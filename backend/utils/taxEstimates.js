//SARS rates for the 2027 tax year (1 March 2026 to 28 February 2027)
// Source: https://www.sars.gov.za/tax-rates/income-tax/rates-of-tax-for-individuals/

const TAX_YEAR = 2027;
const PRIMARY_REBATE = 17820;

const BRACKETS = [
    {from: 0, upTo: 245100, base: 0, rate: 0.18 },
     {from: 245100, upTo: 383100, base: 44118, rate: 0.26 },
 { from: 383100, upTo: 530200, base: 79998, rate: 0.31 },
 { from: 530200, upTo: 695800, base: 125599, rate: 0.36 },
 { from: 695800, upTo: 887000, base: 185215, rate: 0.39 },
 {from: 887000, upTo: 1878600, base: 259783, rate: 0.41},
  {from: 1878600, upTo: Infinity, base: 666339, rate: 0.45},
];


const getTaxYearRange = () => ({
    start: new Date(Date.UTC(TAX_YEAR - 1, 2, 1)), //1 Macrh
    end: new Date(Date.UTC(TAX_YEAR, 2, 1)),
});

const estimatedTax = (taxableIncome) => {
    if(taxableIncome <= 0) return 0;


//FIND THE BRACKET THE INCOME FALLS IN
const bracket = 
BRACKETS.find((b) => taxableIncome <= b.upTo) || BRACKETS[BRACKETS.length -1];

const taxBeforeRebate = bracket.base + (taxableIncome - bracket.from) * bracket.rate;
const tax = Math.max(0, taxBeforeRebate - PRIMARY_REBATE);

return Math.round (tax * 100)/100;

};

const round2 = (n) => Math.round(n * 100) /100;

//how much income falls in each band and the tax on it before dedction

const taxBreakdown = (taxableIncome) =>
    BRACKETS.map((b) => {
        const amountInBand = Math.max(0, Math.min(taxableIncome, b.upTo) - b.from);
        return{
            from: b.from,
            upTo: b.upTo == Infinity ? null : b.upTo,
            rate: b.rate,
            amountInBand: round2(amountInBand),
            taxInBand: round2(amountInBand * b.rate),
        };
    });

    //income below this pays no tax
    const TAX_THRESHOLD =PRIMARY_REBATE /BRACKETS[0].rate;

module.exports = { TAX_YEAR, PRIMARY_REBATE, TAX_THRESHOLD, getTaxYearRange, estimatedTax, taxBreakdown };