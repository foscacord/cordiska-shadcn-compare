// name: Content=Single, Step=Next
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "./radio-group";

const choices = [
  { value: "landing-page", label: "A landing page" },
  { value: "dashboard", label: "A dashboard" },
  { value: "mobile-app", label: "A mobile app" },
];

export default function Mockup() {
  return (
    <main className="flex min-h-dvh items-start justify-center p-6">
      <div className="flex w-full max-w-md flex-col gap-4">
        <p className="text-xs font-medium text-muted-foreground">1 of 3</p>

        <h2 className="text-base font-medium">What are you building?</h2>

        <p className="text-sm text-muted-foreground">
          Pick the option that fits best.
        </p>

        <RadioGroup defaultValue="dashboard" className="gap-2">
          {choices.map((choice) => (
            <Label
              key={choice.value}
              htmlFor={choice.value}
              className="gap-3 rounded-md border p-3 has-[[data-state=checked]]:border-ring has-[[data-state=checked]]:bg-muted"
            >
              <RadioGroupItem id={choice.value} value={choice.value} />
              {choice.label}
            </Label>
          ))}
        </RadioGroup>

        <div className="flex items-center justify-between gap-2">
          <Button variant="outline" size="sm">
            Previous
          </Button>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              Skip
            </Button>
            <Button size="sm">Next</Button>
          </div>
        </div>
      </div>
    </main>
  );
}
