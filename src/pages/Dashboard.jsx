import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import SummaryCards from "../components/SummaryCards";
import {
  normalizeTransactions,
  calculateSummary,
} from "../utils/transactionUtils";
import {
  getTransactions,
  getTransfers,
} from "../utils/storage";
import "./PageLayout.css";

function Dashboard({ goPage, activePage }) {
  const [transactions, setTransactions] = useState([]);
  const [transfers, setTransfers] = useState([]);

  useEffect(() => {
    refreshDashboard();
  }, []);

  const money = (value) =>
    Number(Number(value || 0).toFixed(2));

  const refreshDashboard = () => {
    try {
      const transactionData = getTransactions();
      const transferData = getTransfers();

      setTransactions(
        normalizeTransactions(transactionData || [])
      );

      setTransfers(transferData || []);
    } catch (err) {
      console.error("Dashboard load error:", err);

      setTransactions([]);
      setTransfers([]);
    }
  };

  const transactionSummary =
    calculateSummary(transactions);

  let cashBalance = money(
    transactionSummary.cashBalance
  );

  let bankBalance = money(
    transactionSummary.bankBalance
  );

  let investmentBalance = money(
    transactionSummary.investmentBalance
  );

  transfers.forEach((tr) => {
    const amount = money(tr.amount);

    const from = (
      tr.fromAccount || ""
    ).toUpperCase();

    const to = (
      tr.toAccount || ""
    ).toUpperCase();

    if (from === "CASH") cashBalance -= amount;
    if (from === "BANK") bankBalance -= amount;
    if (from === "INVESTMENT")
      investmentBalance -= amount;

    if (to === "CASH") cashBalance += amount;
    if (to === "BANK") bankBalance += amount;
    if (to === "INVESTMENT")
      investmentBalance += amount;
  });

  cashBalance = money(cashBalance);
  bankBalance = money(bankBalance);
  investmentBalance = money(
    investmentBalance
  );

  const totalSaving = money(
    bankBalance + cashBalance
  );

  return (
    <div className="page-layout">
      <Sidebar
        goPage={goPage}
        activePage={activePage}
      />

      <main className="page-main">
        <section className="page-header">
          <h1>📊 Dashboard</h1>

          <p>
            Bank, Cash, Investment and Total
            Saving overview
          </p>
        </section>

        <SummaryCards
          bankBalance={bankBalance}
          cashBalance={cashBalance}
          investmentBalance={
            investmentBalance
          }
          totalSaving={totalSaving}
        />
      </main>
    </div>
  );
}

export default Dashboard;