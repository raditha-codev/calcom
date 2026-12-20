import { TooltipProvider } from "@radix-ui/react-tooltip";
import { render } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it } from "vitest";

import { Alert } from "./alert";
import { Badge, InfoBadge } from "./badge";
import { Button } from "./button";
import { Card } from "./card";
import { Dialog, DialogContent, DialogHeader } from "./dialog";
import { EmptyScreen } from "./empty-screen";
import { Switch, TextField, ToggleGroup } from "./form";
import { Spinner } from "./icon";

describe("Core UI components accessibility (jest-axe)", () => {
  it("Button has no axe violations", async () => {
    const { container } = render(
      <div>
        <Button color="primary">Save changes</Button>
        <Button color="secondary" variant="icon" StartIcon="plus" aria-label="Add item" />
      </div>
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it("Alert has no axe violations", async () => {
    const { container } = render(
      <Alert severity="error" title="Booking failed" message="Please select another time slot." />
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it("Badge and InfoBadge have no axe violations", async () => {
    const { container } = render(
      <TooltipProvider>
        <div>
          <Badge variant="green">Confirmed</Badge>
          <InfoBadge content="More details about this setting" />
        </div>
      </TooltipProvider>
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it("Card has no axe violations", async () => {
    const { container } = render(
      <Card variant="default" title="Event Type" description="30 minute meeting" />
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it("Dialog has no axe violations", async () => {
    const { baseElement } = render(
      <Dialog open>
        <DialogContent title="Confirm deletion" description="This action cannot be undone.">
          <DialogHeader title="Confirm deletion" subtitle="This action cannot be undone." />
          <Button color="destructive">Delete</Button>
        </DialogContent>
      </Dialog>
    );
    expect(await axe(baseElement)).toHaveNoViolations();
  });

  it("TextField with label has no axe violations", async () => {
    const { container } = render(
      <TextField id="email-input" label="Email address" name="email" type="email" />
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it("Switch with label has no axe violations", async () => {
    const { container } = render(<Switch id="enable-feature" label="Enable notifications" />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it("ToggleGroup has no axe violations", async () => {
    const { container } = render(
      <ToggleGroup
        defaultValue="month"
        options={[
          { value: "month", label: "Month" },
          { value: "week", label: "Week" },
          { value: "column", label: "Column" },
        ]}
      />
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it("EmptyScreen has no axe violations", async () => {
    const { container } = render(
      <EmptyScreen
        Icon="calendar"
        headline="No upcoming bookings"
        description="Your upcoming bookings will appear here."
      />
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it("Spinner has no axe violations", async () => {
    const { container } = render(<Spinner />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
