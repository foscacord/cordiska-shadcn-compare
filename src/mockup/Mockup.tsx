// Questo è il file che la tua AI deve riscrivere: ricrea qui il frame di Figma.
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Mockup() {
  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Qui va il tuo mockup</CardTitle>
          <CardDescription>Incolla il link del frame a sinistra e premi «Genera».</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" placeholder="nome@esempio.it" />
          <Button>Continua</Button>
        </CardContent>
      </Card>
    </main>
  );
}
