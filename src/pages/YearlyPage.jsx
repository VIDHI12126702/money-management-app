import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import YearlyAnalytics from "../components/YearlyAnalytics";

import {
  getTransactions,
  getTransfers,
} from "../utils/storage";

import { normalizeTransactions } from "../utils/transactionUtils";

import "./PageLayout.css";

function YearlyPage({ goPage, activePage }) {
  const [transactions, setTransactions] = useState([]);
  const [transfers, setTransfers] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = () => {
    try {
      const transactionData = getTransactions();
      const transferData = getTransfers();

      setTransactions(
        normalizeTransactions(transactionData || [])
      );

      setTransfers(transferData || []);
    } catch (err) {
      console.error(
        "Error fetching yearly data:",
        err
      );

      setTransactions([]);
      setTransfers([]);
    }
  };

  return (
    <div className="page-layout">
      <Sidebar
        goPage={goPage}
        activePage={activePage}
      />

      <main className="page-main">
        <section className="page-header">
          <h1>📈 Yearly Analysis</h1>

          <p>
            Track your yearly balance
            performance
          </p>
        </section>

        <YearlyAnalytics
          transactions={transactions}
          transfers={transfers}
        />
      </main>
    </div>
  );
}

export default YearlyPage;