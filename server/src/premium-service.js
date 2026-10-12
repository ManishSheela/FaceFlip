import { randomUUID } from "node:crypto";
import { Router } from "express";
import { prisma } from "./db.js";
import {
  ACCOUNT_RATE_LIMIT,
  AUTH_ERRORS,
  MS_PER_DAY,
  PAYMENT_STATUS,
  PREMIUM_PLANS,
  RAZORPAY_CURRENCY,
  RAZORPAY_ORDER_PAID_EVENT,
  RAZORPAY_SIGNATURE_HEADER,
} from "./constants.js";
import { requireSession } from "./auth.js";
import { asyncRoute, isPremiumActive, toPublicUser } from "./helper.js";
import { rateLimitByUser } from "./rate-limit.js";
import {
  createRazorpayOrder,
  isRazorpayConfigured,
  verifyCheckoutSignature,
  verifyWebhookSignature,
} from "./razorpay.js";

function planByCode(code) {
  return Object.values(PREMIUM_PLANS).find((plan) => plan.code === code);
}

async function markPaidAndGrantPremium(orderId, paymentId) {
  return prisma.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({
      where: { razorpayOrderId: orderId },
    });
    if (!payment) return null;

    const claimed = await tx.payment.updateMany({
      where: { id: payment.id, status: PAYMENT_STATUS.created },
      data: {
        status: PAYMENT_STATUS.paid,
        razorpayPaymentId: paymentId,
        paidAt: new Date(),
      },
    });

    const user = await tx.user.findUnique({ where: { id: payment.userId } });
    if (claimed.count === 0) return user;

    const extendFrom = isPremiumActive(user) ? user.premiumExpiresAt : new Date();
    const days = planByCode(payment.plan).days;

    return tx.user.update({
      where: { id: user.id },
      data: {
        premiumPlan: payment.plan,
        premiumExpiresAt: new Date(extendFrom.getTime() + days * MS_PER_DAY),
      },
    });
  });
}

export function createPremiumRouter({ onUserUpdated }) {
  const router = Router();
  const limitAccount = rateLimitByUser(ACCOUNT_RATE_LIMIT);

  router.post(
    "/orders",
    requireSession,
    limitAccount,
    asyncRoute(async (req, res) => {
      const plan = Object.hasOwn(PREMIUM_PLANS, req.body?.plan)
        ? PREMIUM_PLANS[req.body.plan]
        : null;
      if (!plan) return res.status(400).json({ error: AUTH_ERRORS.invalidPlan });

      if (!isRazorpayConfigured()) {
        return res.status(503).json({ error: AUTH_ERRORS.paymentsUnavailable });
      }

      const order = await createRazorpayOrder({
        amountPaise: plan.amountPaise,
        receipt: randomUUID(),
        notes: { userId: req.userId, plan: plan.code },
      });

      await prisma.payment.create({
        data: {
          userId: req.userId,
          plan: plan.code,
          amountPaise: plan.amountPaise,
          razorpayOrderId: order.id,
        },
      });

      res.json({
        orderId: order.id,
        amountPaise: plan.amountPaise,
        currency: RAZORPAY_CURRENCY,
        keyId: process.env.RAZORPAY_KEY_ID,
      });
    }),
  );

  router.post(
    "/verify",
    requireSession,
    limitAccount,
    asyncRoute(async (req, res) => {
      const { orderId, paymentId, signature } = req.body ?? {};
      if (
        typeof orderId !== "string" ||
        typeof paymentId !== "string" ||
        !verifyCheckoutSignature({ orderId, paymentId, signature })
      ) {
        return res.status(400).json({ error: AUTH_ERRORS.invalidPayment });
      }

      const owner = await markPaidAndGrantPremium(orderId, paymentId);
      if (owner) onUserUpdated(owner);
      if (owner?.id !== req.userId) {
        return res.status(404).json({ error: AUTH_ERRORS.paymentNotFound });
      }

      res.json({ user: toPublicUser(owner) });
    }),
  );

  router.post(
    "/webhook",
    asyncRoute(async (req, res) => {
      if (!verifyWebhookSignature(req.rawBody, req.get(RAZORPAY_SIGNATURE_HEADER))) {
        return res.status(400).json({ error: AUTH_ERRORS.invalidPayment });
      }

      const { event, payload } = req.body ?? {};
      const orderId = payload?.order?.entity?.id;
      const paymentId = payload?.payment?.entity?.id;

      if (event === RAZORPAY_ORDER_PAID_EVENT && orderId && paymentId) {
        const owner = await markPaidAndGrantPremium(orderId, paymentId);
        if (owner) onUserUpdated(owner);
        else console.error(`Razorpay webhook for unknown order ${orderId}`);
      }

      res.json({ ok: true });
    }),
  );

  return router;
}
