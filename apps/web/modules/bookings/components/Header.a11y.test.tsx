import { BookerLayouts } from "@calcom/prisma/zod-utils";
import { TooltipProvider } from "@radix-ui/react-tooltip";
import { render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";

import { Header } from "./Header";

vi.mock("@calcom/atoms/hooks/useIsPlatform", () => ({
  useIsPlatform: () => false,
}));

vi.mock("@calcom/embed-core/embed-iframe", () => ({
  useIsEmbed: () => false,
}));

vi.mock("@calcom/features/bookings/Booker/BookerStoreProvider", () => ({
  useBookerStoreContext: (selector: (state: Record<string, unknown>) => unknown) =>
    selector({
      layout: BookerLayouts.MONTH_VIEW,
      setLayout: vi.fn(),
      selectedDate: "2026-12-20",
      setSelectedDate: vi.fn(),
      addToSelectedDate: vi.fn(),
    }),
}));

vi.mock("@calcom/features/bookings/Booker/components/hooks/useInitializeWeekStart", () => ({
  useInitializeWeekStart: vi.fn(),
}));

vi.mock("@calcom/lib/hooks/useLocale", () => ({
  useLocale: () => ({
    t: (key: string) =>
      ({
        switch_monthly: "Switch to monthly view",
        switch_weekly: "Switch to weekly view",
        switch_columnview: "Switch to column view",
        need_help: "Need help",
        troubleshooter_tooltip: "Troubleshoot availability",
        today: "Today",
      })[key] ?? key,
    i18n: { language: "en" },
  }),
}));

describe("Booker Header accessibility", () => {
  it("renders layout toggle screen-reader labels without a literal $ prefix and has no axe violations", async () => {
    const { container } = render(
      <TooltipProvider>
        <Header
          extraDays={7}
          isMobile={false}
          enabledLayouts={[BookerLayouts.MONTH_VIEW, BookerLayouts.WEEK_VIEW, BookerLayouts.COLUMN_VIEW]}
          nextSlots={7}
          eventSlug="30min"
          isMyLink={false}
        />
      </TooltipProvider>
    );

    expect(screen.getByText("Switch to monthly view")).toBeInTheDocument();
    expect(screen.getByText("Switch to weekly view")).toBeInTheDocument();
    expect(screen.getByText("Switch to column view")).toBeInTheDocument();
    expect(container.textContent).not.toContain("$Switch");

    expect(await axe(container)).toHaveNoViolations();
  });
});
