"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GENDER_PREF_OPTIONS, PREMIUM_GATED_GENDER_PREFS, ROUTES } from "@/constants";
import { useSession, useSessionActions } from "@/hooks/use-session";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { CenteredScreen } from "@/components/layout/centered-screen";
import { PremiumGateDialog } from "@/components/dialogs/premium-gate-dialog";
import type { GenderPref } from "@/types";

export default function GenderPage() {
  const router = useRouter();
  const { genderPref, isPremium } = useSession();
  const { setGenderPref } = useSessionActions();
  const [gateOpen, setGateOpen] = useState(false);

  return (
    <CenteredScreen maxWidth={420} background>
      <Card className="flex flex-col gap-6 p-7">
        <div>
          <h2 className="m-0 mb-1">Who do you want to meet?</h2>
          <p className="text-muted m-0 text-sm">
            You can change this anytime in Settings.
          </p>
        </div>

        <SegmentedControl
          aria-label="Who do you want to meet?"
          options={GENDER_PREF_OPTIONS}
          value={genderPref}
          onValueChange={(v) => setGenderPref(v as GenderPref)}
          lockedValues={isPremium ? [] : PREMIUM_GATED_GENDER_PREFS}
          onLockedSelect={() => setGateOpen(true)}
          className="w-fit"
        />

        <Button
          variant="primary"
          block
          size="lg"
          onClick={() => router.push(ROUTES.call)}
        >
          Continue
        </Button>
      </Card>

      <PremiumGateDialog open={gateOpen} onOpenChange={setGateOpen} />
    </CenteredScreen>
  );
}
