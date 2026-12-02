import { useEffect, useState } from "react";
import { api, errorMessage } from "../api/client";
import { rand, formatDate } from "../utils/format";
import { card, btnSecondary, errorText, th, td } from "../utils/styles";

const pct = (part, whole) => (whole > 0 ? Math.min(100, (part / whole) * 100) : 0);

const monthLabel = (key) => {
 const [year, month] = key.split("-");
 return new Date(Number(year), Number(month) - 1, 1).toLocaleDateString("en-ZA", {
 month: "short",
 year: "2-digit",
 });
};

const Income = () => {
 const [data, setData] = useState(null);
 const [loading, setLoading] = useState(true);
        const [error, setError] = useState("");

const [verifyResult, setVerifyResult] = useState(null);
 const [verifying, setVerifying] = useState(false);

            useEffect(() => {
            const loadIncome = async () => {
                try {
                setData(await api("/income"));
                    } catch (err) {
                    setError(errorMessage(err));
                    } finally {
                    setLoading(false);
                    }
                    };
                    loadIncome();
                    }, []);

   const handleVerify = async () => {
            setVerifying(true);
            setError("");
            try {
            setVerifyResult(await api("/transactions/verify"));
        } catch (err) {
        setError(errorMessage(err));
        } finally {
        setVerifying(false);
        }
        };

 // safe defaults, so an unexpected response can't blank the page
 const totalIncome = data?.totalIncome ?? 0;
 const taxEstimate = data?.estimatedTax ?? 0;
 const incomeAfterTax = totalIncome - taxEstimate;
 const threshold = data?.taxThreshold ?? 0;
 const rebate = data?.primaryRebate ?? 0;
 const breakdown = data?.taxBreakdown ?? [];
 const transactions = data?.transactions ?? [];
 const months = Object.entries(data?.monthly ?? {}).sort(([a], [b]) => a.localeCompare(b));
 const maxMonth = Math.max(0, ...months.map(([, total]) => total));

 const effectiveRate = totalIncome > 0 ? ((taxEstimate / totalIncome) * 100).toFixed(1) : "0.0";
 const overThreshold = totalIncome > threshold;
 const taxBeforeRebate = breakdown.reduce((sum, band) => sum + band.taxInBand, 0);
 const rebateApplied = Math.min(rebate, taxBeforeRebate);

 return (
 <div className="mx-auto max-w-5xl p-4">
    <h1 className="text-3xl font-bold">Income and tax</h1>

        {loading && <p className="mt-4">Loading...</p>}
        {error && <p className={`${errorText} mt-4`}>{error}</p>}

            {data && (
            <>
            {data.taxYear && <p className="mb-4 text-sm text-forest-500">Tax year: {data.taxYear}</p>}

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
        ["Total income", rand.format(totalIncome)],
    ["Estimated tax", rand.format(taxEstimate)],
    ["After tax", rand.format(incomeAfterTax)],
    ["Effective rate", `${effectiveRate}%`],
 ].map(([label, value]) => (
 <div key={label} className={card}>
            <p className="text-sm text-forest-500">{label}</p>
            <p className="text-xl font-bold">{value}</p>
            </div>
            ))}
            </div>
            {data.disclaimer && <p className="mt-2 text-xs text-forest-500">{data.disclaimer}</p>}

                {/* tax-free threshold progress */}
                    <div className={`${card} mt-6`}>
                    <h2 className="text-lg font-semibold">Tax-free threshold</h2>
                    <p className="mb-3 text-sm text-forest-500">
                    You pay no income tax until you earn {rand.format(threshold)} in a tax year.
                        </p>
                        <div className="h-4 w-full overflow-hidden rounded-full bg-cream-300">
                        <div
                        className={`h-4 rounded-full ${overThreshold ? "bg-amber-500" : "bg-forest-700"}`}
                        style={{ width: `${pct(totalIncome, threshold)}%` }}
                    />
                </div>
                <p className="mt-2 text-sm">
                {overThreshold
                ? `You are ${rand.format(totalIncome - threshold)} over the threshold.`
    : `${rand.format(threshold - totalIncome)} left before tax starts (${pct(
    totalIncome,
    threshold
    ).toFixed(0)}% used).`}
    </p>
    </div>

    {/* where the income goes */}
    <div className={`${card} mt-6`}>
        <h2 className="mb-3 text-lg font-semibold">Where your income goes</h2>
        {totalIncome === 0 ? (
        <p className="text-sm text-forest-500">No income recorded yet.</p>
                ) : (
                <>
                <div className="flex h-6 w-full overflow-hidden rounded bg-cream-300">
                <div
                    className="bg-forest-700"
                    style={{ width: `${pct(incomeAfterTax, totalIncome)}%` }}
                    />
                    <div
                    className="bg-amber-500"
                    style={{ width: `${pct(taxEstimate, totalIncome)}%` }}
                />
                </div>
                <div className="mt-2 flex flex-wrap gap-4 text-sm">
                <span>
            <span className="mr-1 inline-block h-3 w-3 rounded-sm bg-forest-700" />
        Yours: {rand.format(incomeAfterTax)}
        </span>
        <span>
    <span className="mr-1 inline-block h-3 w-3 rounded-sm bg-amber-500" />
 Estimated tax: {rand.format(taxEstimate)}
        </span>
        </div>
        </>
        )}
        </div>

        {/* bracket breakdown */}
        <div className={`${card} mt-6 overflow-x-auto`}>
            <h2 className="mb-1 text-lg font-semibold">How your tax is worked out</h2>
                <p className="mb-3 text-sm text-forest-500">
                        Each slice of income is taxed at its own SARS rate.
                        </p>
                {breakdown.length === 0 ? (
                <p className="text-sm text-forest-500">No income recorded yet.</p>
                ) : (
                <table className="w-full text-left text-sm">
            <thead>
            <tr>
            <th className={th}>Band</th>
            <th className={th}>Rate</th>
        <th className={th}>Your income in band</th>
 <th className={th}>Tax</th>
 </tr>
 </thead>
 <tbody>
 {breakdown.map((band) => (
    <tr key={band.from}>
        <td className={td}>
            {rand.format(band.from)} to{" "}
            {band.upTo === null ? "and above" : rand.format(band.upTo)}
            </td>
            <td className={td}>{(band.rate * 100).toFixed(0)}%</td>
        <td className={`${td} min-w-40`}>
    <div className="h-2 w-full rounded-full bg-cream-300">
 <div
    className="h-2 rounded-full bg-forest-700"
    style={{ width: `${pct(band.amountInBand, totalIncome)}%` }}
    />
    </div>
    <span className="text-xs">{rand.format(band.amountInBand)}</span>
    </td>
        <td className={td}>{rand.format(band.taxInBand)}</td>
        </tr>
            ))}
            <tr>
                <td className={td} colSpan={3}>
                Primary rebate
                </td>
                    <td className={td}>-{rand.format(rebateApplied)}</td>
                </tr>
                <tr className="font-bold">
            <td className={td} colSpan={3}>
            Estimated tax
        </td>
    <td className={td}>{rand.format(taxEstimate)}</td>
    </tr>
    </tbody>
    </table>
    )}
 </div>

          {/* monthly chart */}
          <div className={`${card} mt-6`}>
            <h2 className="mb-3 text-lg font-semibold">Monthly income</h2>
            {months.length === 0 ? (
              <p className="text-sm text-forest-500">No income recorded yet.</p>
            ) : (
              <div className="flex items-end gap-3 overflow-x-auto">
                {months.map(([month, total]) => (
                  <div key={month} className="flex min-w-14 flex-1 flex-col items-center">
                    <span className="mb-1 text-xs">{rand.format(total)}</span>
                    <div className="flex h-32 w-full items-end">
                      <div
                        className="w-full rounded-t bg-forest-700"
                        style={{ height: `${pct(total, maxMonth)}%` }}
                      />
                    </div>
                    <span className="mt-1 text-xs text-forest-500">{monthLabel(month)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* transactions */}
          <h2 className="mb-2 mt-8 text-xl font-semibold">Transactions</h2>
          <div className={`${card} overflow-x-auto`}>
            {transactions.length === 0 ? (
              <p className="text-sm text-forest-500">No transactions yet.</p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr>
                    <th className={th}>Date</th>
                    <th className={th}>Client</th>
                    <th className={th}>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((t) => (
                    <tr key={t._id}>
                      <td className={td}>{formatDate(t.recordedAt)}</td>
                      <td className={td}>{t.client?.fullName}</td>
                      <td className={td}>{rand.format(t.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* ledger integrity */}
          <h2 className="mb-2 mt-8 text-xl font-semibold">Ledger check</h2>
          <p className="mb-2 text-sm text-forest-500">
            Checks that none of your transaction records have been altered.
          </p>
          <button onClick={handleVerify} disabled={verifying} className={btnSecondary}>
            {verifying ? "Checking..." : "Verify ledger"}
          </button>
          {verifyResult &&
            (verifyResult.valid ? (
              <p className="mt-2 text-forest-700">
                Ledger intact: {verifyResult.checked} records checked.
              </p>
            ) : (
              <p className="mt-2 text-red-700">
                Tampering detected at record #{verifyResult.brokenAtSequence}.
              </p>
            ))}
        </>
      )}
    </div>
  );
};

export default Income;