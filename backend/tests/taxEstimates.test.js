const test = require("node:test");
const assert = require("node:assert/strict");

const {
    TAX_YEAR,
    PRIMARY_REBATE,
    TAX_THRESHOLD,
    getTaxYearRange,
    estimatedTax,
    taxBreakdown,
} = require("../utils/taxEstimates");

test("uses the 2027 SARS tax year", () => {
    assert.equal(TAX_YEAR, 2027);
    assert.equal(PRIMARY_REBATE, 17820);
});

test("returns the correct tax year date range", () => {
    const { start, end } = getTaxYearRange();

    assert.equal(start.toISOString(), "2026-03-01T00:00:00.000Z");
    assert.equal(end.toISOString(), "2027-03-01T00:00:00.000Z");
});

test("calculates the primary tax threshold correctly", () => {
    assert.equal(TAX_THRESHOLD, 99000);
    assert.equal(estimatedTax(TAX_THRESHOLD), 0);
});

test("returns zero tax for zero or negative income", () => {
    assert.equal(estimatedTax(0), 0);
    assert.equal(estimatedTax(-1000), 0);
});

test("calculates tax correctly in the first bracket", () => {
    assert.equal(estimatedTax(150000), 9180);
});

test("calculates tax correctly in the second bracket", () => {
    assert.equal(estimatedTax(300000), 40572);
});

test("calculates tax correctly in the highest bracket", () => {
    assert.equal(estimatedTax(2000000), 703149);
});

test("breaks income into the correct tax brackets", () => {
    const breakdown = taxBreakdown(300000);

    assert.equal(breakdown[0].amountInBand, 245100);
    assert.equal(breakdown[1].amountInBand, 54900);
    assert.equal(breakdown[2].amountInBand, 0);
});

test("returns null for the unlimited upper tax bracket", () => {
    const breakdown = taxBreakdown(2000000);

    assert.equal(breakdown[6].upTo, null);
});