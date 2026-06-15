import { useEffect, useState, useRef } from "react";
import Sidebar from "../components/Sidebar";
import {
  getTransfers,
  saveTransfers,
  getTransactions,
} from "../utils/storage";

import "./PageLayout.css";

import { Card } from "primereact/card";
import { Button } from "primereact/button";
import { InputNumber } from "primereact/inputnumber";
import { Dropdown } from "primereact/dropdown";
import { Calendar } from "primereact/calendar";
import { InputTextarea } from "primereact/inputtextarea";
import { Toast } from "primereact/toast";
import {
  ConfirmDialog,
  confirmDialog,
} from "primereact/confirmdialog";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";

function TransferPage({ goPage, activePage }) {
  const toast = useRef(null);

  const [list, setList] = useState([]);
  const [amount, setAmount] = useState(null);
  const [fromAccount, setFromAccount] = useState("CASH");
  const [toAccount, setToAccount] = useState("BANK");
  const [date, setDate] = useState(new Date());
  const [note, setNote] = useState("");

  const [summary, setSummary] = useState({
    cashBalance: 0,
    bankBalance: 0,
    investmentBalance: 0,
    totalBalance: 0,
  });

  const user = JSON.parse(
    localStorage.getItem("loggedInUser")
  );

  const userCurrency = (
    user?.currency || "INR"
  ).toUpperCase();

  const currencyOptions = [
    { code: "INR", symbol: "₹" },
    { code: "CAD", symbol: "C$" },
    { code: "USD", symbol: "$" },
    { code: "EUR", symbol: "€" },
    { code: "GBP", symbol: "£" },
    { code: "AUD", symbol: "A$" },
  ];

  const accountOptions = [
    { label: "Cash", value: "CASH" },
    { label: "Bank", value: "BANK" },
    { label: "Investment", value: "INVESTMENT" },
  ];

  const getCurrencySymbol = (code) => {
    const found = currencyOptions.find(
      (item) => item.code === code
    );

    return found ? found.symbol : `${code} `;
  };

  const currencySymbol =
    getCurrencySymbol(userCurrency);

  useEffect(() => {
    refreshPage();
  }, []);

  const money = (value) =>
    Number(Number(value || 0).toFixed(2));

  const formatDateForApi = (value) => {
    if (!value) return null;

    const d = new Date(value);

    return `${d.getFullYear()}-${String(
      d.getMonth() + 1
    ).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
  };

  const showSuccess = (detail) => {
    toast.current?.show({
      severity: "success",
      summary: "Success",
      detail,
    });
  };

  const showError = (detail) => {
    toast.current?.show({
      severity: "error",
      summary: "Error",
      detail,
    });
  };

  const buildSummary = (
    transactionList,
    transferList
  ) => {
    let cash = 0;
    let bank = 0;
    let investment = 0;

    transactionList.forEach((t) => {
      const amt = money(t.amount);

      const type = (
        t.type || ""
      ).toUpperCase();

      const account = (
        t.account ||
        t.paymentMethod ||
        ""
      ).toUpperCase();

      if (account === "CASH") {
        if (type === "INCOME") cash += amt;
        if (type === "EXPENSE") cash -= amt;
      }

      if (account === "BANK") {
        if (type === "INCOME") bank += amt;
        if (type === "EXPENSE") bank -= amt;
      }

      if (account === "INVESTMENT") {
        if (type === "INCOME")
          investment += amt;

        if (type === "EXPENSE")
          investment -= amt;
      }
    });

    transferList.forEach((tr) => {
      const amt = money(tr.amount);

      const from = (
        tr.fromAccount || ""
      ).toUpperCase();

      const to = (
        tr.toAccount || ""
      ).toUpperCase();

      if (from === "CASH") cash -= amt;
      if (from === "BANK") bank -= amt;
      if (from === "INVESTMENT")
        investment -= amt;

      if (to === "CASH") cash += amt;
      if (to === "BANK") bank += amt;
      if (to === "INVESTMENT")
        investment += amt;
    });

    setSummary({
      cashBalance: money(cash),
      bankBalance: money(bank),
      investmentBalance: money(investment),
      totalBalance: money(
        cash + bank + investment
      ),
    });
  };

  const refreshPage = () => {
    try {
      const transferList = getTransfers();
      const transactionList =
        getTransactions();

      setList(transferList || []);

      buildSummary(
        transactionList || [],
        transferList || []
      );
    } catch (err) {
      console.error(err);
      showError(
        "Failed to load transfer data"
      );
    }
  };

  const handleSave = () => {
    const cleanAmount = money(amount);

    if (cleanAmount <= 0) {
      showError("Enter valid amount");
      return;
    }

    if (fromAccount === toAccount) {
      showError(
        "From account and To account cannot be same"
      );
      return;
    }

    const transfers = getTransfers();

    transfers.push({
      id: Date.now(),
      amount: cleanAmount,
      fromAccount,
      toAccount,
      date: formatDateForApi(date),
      note: note.trim(),
    });

    saveTransfers(transfers);

    setAmount(null);
    setFromAccount("CASH");
    setToAccount("BANK");
    setDate(new Date());
    setNote("");

    refreshPage();

    showSuccess(
      "Transfer saved successfully"
    );
  };

  const handleDelete = (id) => {
    confirmDialog({
      message:
        "Are you sure you want to delete this transfer?",
      header: "Delete Confirmation",
      icon: "pi pi-exclamation-triangle",
      acceptClassName:
        "p-button-danger",

      accept: () => {
        const updated =
          getTransfers().filter(
            (item) => item.id !== id
          );

        saveTransfers(updated);

        refreshPage();

        showSuccess(
          "Transfer deleted successfully"
        );
      },
    });
  };

  const amountBody = (rowData) => (
    <b>
      {currencySymbol}
      {money(rowData.amount).toFixed(2)}
    </b>
  );

  const actionBody = (rowData) => (
    <Button
      icon="pi pi-trash"
      severity="danger"
      rounded
      outlined
      onClick={() =>
        handleDelete(rowData.id)
      }
    />
  );

  return (
    <div className="page-layout">
      <Toast ref={toast} />
      <ConfirmDialog />

      <Sidebar
        goPage={goPage}
        activePage={activePage}
      />

      <main className="page-main">
        <section className="page-header">
          <h1>🏦 Transfer Money</h1>
          <p>
            Move money between Cash,
            Bank and Investment
          </p>
        </section>

        <div
          className="grid"
          style={{ marginBottom: "20px" }}
        >
          <Card title="💵 Cash Balance">
            <h2>
              {currencySymbol}
              {summary.cashBalance.toFixed(2)}
            </h2>
          </Card>

          <Card title="🏦 Bank Balance">
            <h2>
              {currencySymbol}
              {summary.bankBalance.toFixed(2)}
            </h2>
          </Card>

          <Card title="📈 Investment Balance">
            <h2>
              {currencySymbol}
              {summary.investmentBalance.toFixed(
                2
              )}
            </h2>
          </Card>
        </div>

        <Card
          title="Create Transfer"
          style={{ marginBottom: "20px" }}
        >
          <div className="p-fluid">
            <div className="field">
              <label>Amount</label>
              <InputNumber
                value={amount}
                onValueChange={(e) =>
                  setAmount(e.value)
                }
              />
            </div>

            <div className="field">
              <label>From Account</label>
              <Dropdown
                value={fromAccount}
                options={accountOptions}
                onChange={(e) =>
                  setFromAccount(e.value)
                }
              />
            </div>

            <div className="field">
              <label>To Account</label>
              <Dropdown
                value={toAccount}
                options={accountOptions}
                onChange={(e) =>
                  setToAccount(e.value)
                }
              />
            </div>

            <div className="field">
              <label>Date</label>
              <Calendar
                value={date}
                onChange={(e) =>
                  setDate(e.value)
                }
                showIcon
              />
            </div>

            <div className="field">
              <label>Note</label>
              <InputTextarea
                rows={3}
                value={note}
                onChange={(e) =>
                  setNote(e.target.value)
                }
              />
            </div>

            <Button
              label="Save Transfer"
              icon="pi pi-check"
              onClick={handleSave}
            />
          </div>
        </Card>

        <Card title="Transfer History">
          <DataTable
            value={list}
            paginator
            rows={10}
            emptyMessage="No transfers found"
          >
            <Column
              field="date"
              header="Date"
            />
            <Column
              field="fromAccount"
              header="From"
            />
            <Column
              field="toAccount"
              header="To"
            />
            <Column
              header="Amount"
              body={amountBody}
            />
            <Column
              field="note"
              header="Note"
            />
            <Column
              header="Action"
              body={actionBody}
            />
          </DataTable>
        </Card>
      </main>
    </div>
  );
}

export default TransferPage;