import { describe, it as test } from "node:test";
import assert from "node:assert/strict";
import { findParts } from "./partFinderService";
import type { InventoryItem } from "@/types/inventory";

const part = (values: Partial<InventoryItem> = {}): InventoryItem => ({
  id: 1, itemId: "A001", name: "CAT5E Patch Cord", partNumber: "LAN-15",
  category: "Electrical", quantity: 3, lowStockThreshold: 5,
  location: "A2", subLocation: "Level 1", description: "1.5m network connection",
  stockAlertEnabled: false, ...values,
});

describe("offline Part Finder", () => {
  test("matches description synonyms", () => {
    assert.equal(findParts("I need an ethernet cable", [part()])[0]?.itemId, "A001");
  });
  test("matches exact IDs containing punctuation", () => {
    assert.equal(findParts("CAP-004", [part({ itemId: "CAP-004" })])[0]?.itemId, "CAP-004");
  });
  test("totals stock across locations", () => {
    const result = findParts("LAN-15", [part(), part({ id: 2, quantity: 4, location: "B2" })])[0];
    assert.equal(result?.totalQuantity, 7);
    assert.deepEqual(result?.locations.map(l => l.location), ["A2", "B2"]);
  });
  test("disabled alerts do not mark positive stock low", () => {
    assert.equal(findParts("LAN-15", [part()])[0]?.status, "available");
  });
  test("enabled alerts mark positive stock low", () => {
    assert.equal(findParts("LAN-15", [part({ stockAlertEnabled: true })])[0]?.status, "low");
  });
  test("zero stock is unavailable even when alerts are disabled", () => {
    assert.equal(findParts("LAN-15", [part({ quantity: 0 })])[0]?.status, "out");
  });
  test("unrelated and empty requests return no matches", () => {
    assert.deepEqual(findParts("hydraulic excavator", [part()]), []);
    assert.deepEqual(findParts("", [part()]), []);
  });
});