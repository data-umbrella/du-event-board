import {
  render,
  screen,
  fireEvent,
  createEvent,
} from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import EventMap from "../EventMap";

describe("EventMap Component", () => {
  it.each([
    ["plain click", {}, true],
    ["Command-click", { metaKey: true }, false],
    ["Ctrl-click", { ctrlKey: true }, false],
    ["Shift-click", { shiftKey: true }, false],
    ["Alt-click", { altKey: true }, false],
  ])("handles a %s on the details link", (_label, options, intercepted) => {
    const handleSelect = vi.fn();
    render(
      <EventMap
        events={[{ id: "1", title: "Map event", lat: 40.7, lng: -74 }]}
        theme="light"
        onSelectEvent={handleSelect}
      />,
    );
    const link = screen.getByRole("link", { name: "View Details" });
    expect(link).toHaveAttribute("href", "?page=event-details&eventId=1");
    // JSDOM does not implement navigation to another tab.
    link.target = "_blank";
    const click = createEvent.click(link, options);

    fireEvent(link, click);

    expect(click.defaultPrevented).toBe(intercepted);
    if (intercepted) {
      expect(handleSelect).toHaveBeenCalledWith("1");
    } else {
      expect(handleSelect).not.toHaveBeenCalled();
    }
  });

  it("renders the empty state when no events have coordinates", () => {
    const eventsWithoutCoords = [
      { id: "1", title: "Online Event", location: "Online" },
    ];
    render(
      <EventMap
        events={eventsWithoutCoords}
        theme="light"
        onSelectEvent={() => {}}
      />,
    );
    expect(screen.getByText("No locations found")).toBeInTheDocument();
  });
});
