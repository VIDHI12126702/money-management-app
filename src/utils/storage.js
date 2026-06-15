// src/utils/storage.js

export const getTransactions = () => {
  return JSON.parse(localStorage.getItem("transactions") || "[]");
};

export const saveTransactions = (data) => {
  localStorage.setItem("transactions", JSON.stringify(data));
};

// ADD SINGLE TRANSACTION
export const saveTransaction = (transaction) => {
  const transactions = getTransactions();

  transactions.push({
    id: Date.now(),
    ...transaction,
  });

  localStorage.setItem(
    "transactions",
    JSON.stringify(transactions)
  );

  return transactions;
};

export const deleteTransaction = (id) => {
  const transactions = getTransactions().filter(
    (item) => item.id !== id
  );

  saveTransactions(transactions);
};

export const getTransfers = () => {
  return JSON.parse(localStorage.getItem("transfers") || "[]");
};

export const saveTransfers = (data) => {
  localStorage.setItem("transfers", JSON.stringify(data));
};

export const getBills = () => {
  return JSON.parse(localStorage.getItem("bills") || "[]");
};

export const saveBills = (data) => {
  localStorage.setItem("bills", JSON.stringify(data));
};

export const getBorrows = () => {
  return JSON.parse(localStorage.getItem("borrows") || "[]");
};

export const saveBorrows = (data) => {
  localStorage.setItem("borrows", JSON.stringify(data));
};