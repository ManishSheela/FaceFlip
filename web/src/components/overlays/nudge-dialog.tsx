import { COPY } from "@/constants";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";

interface NudgeDialogProps {
	onCreateAccount: () => void;
	onDismiss: () => void;
}

export function NudgeDialog({ onCreateAccount, onDismiss }: NudgeDialogProps) {
	return (
		<Sheet label={COPY.nudge.title} placement="center" onClose={onDismiss}>
			<h2 className="m-0 text-[28px] font-extrabold leading-[1.05] tracking-[-0.035em]">
				{COPY.nudge.title}
			</h2>
			<p className="m-0 mt-2.5 text-[15px] leading-normal text-muted">
				{COPY.nudge.body}
			</p>
			<Button block className="mt-[22px]" onClick={onCreateAccount}>
				{COPY.nudge.create}
			</Button>
			<Button
				variant="ghost"
				size="md"
				block
				className="mt-1.5 font-medium"
				onClick={onDismiss}
			>
				{COPY.nudge.dismiss}
			</Button>
		</Sheet>
	);
}
