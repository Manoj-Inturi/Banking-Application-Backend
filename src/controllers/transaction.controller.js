const mongoose = require("mongoose");
const accountModel = require("../models/account.model");
const transactionModel = require("../models/transaction.model");
const ledgerModel = require("../models/ledger.model");
const emailService = require("../services/email.service");

/**
 * - validate req
 * - idempotency key validate
 * - check account status
 * - derive sender balance from ledger
 * - create transaction
 * - debit ledger
 * - credit ledger
 * - mark completed
 * - commit to db
 * - send email
 */

async function createTransaction(req, res) {
    const { fromAccount, toAccount, amount, idempotencyKey } = req.body;

    // req validation
    if (!fromAccount || !toAccount || amount == null || !idempotencyKey) {
        return res.status(400).json({ message: "fromAccount, toAccount, amount and idempotencyKey are required" });
    }

    if (typeof amount !== "number" || amount <= 0) {
        return res.status(400).json({ message: "amount must be a positive number" });
    }

    if (!mongoose.Types.ObjectId.isValid(fromAccount) || !mongoose.Types.ObjectId.isValid(toAccount)) {
        return res.status(400).json({ message: "Invalid fromAccount or toAccount id" });
    }

    if (fromAccount === toAccount) {
        return res.status(400).json({ message: "fromAccount and toAccount cannot be the same" });
    }

    const fromUserAccount = await accountModel.findOne({
        _id: fromAccount
    });

    const toUserAccount = await accountModel.findOne({
        _id: toAccount
    }).populate("user", "email name");

    if (!fromUserAccount || !toUserAccount) {
        return res.status(404).json({ message: "fromAccount or toAccount not found" });
    }

    // verify sender owns fromAccount
    if (!fromUserAccount.user.equals(req.user._id)) {
        return res.status(403).json({ message: "Forbidden: you do not own fromAccount" });
    }

    // validate idempotency key
    const isTransactionAlreadyExists = await transactionModel.findOne({
        idempotencyKey: idempotencyKey
    });

    if (isTransactionAlreadyExists) {
        if (isTransactionAlreadyExists.status === "COMPLETED") {
            return res.status(200).json({ message: "Transaction already processed", transaction: isTransactionAlreadyExists });
        }

        if (isTransactionAlreadyExists.status === "PENDING") {
            return res.status(200).json({ message: "Transaction is already in progress", transaction: isTransactionAlreadyExists });
        }

        if (isTransactionAlreadyExists.status === "FAILED") {
            return res.status(500).json({ message: "Transaction has failed previously", transaction: isTransactionAlreadyExists });
        }

        if (isTransactionAlreadyExists.status === "REVERSED") {
            return res.status(500).json({ message: "Transaction has been reversed previously", transaction: isTransactionAlreadyExists });
        }
    }

    // check account status
    if (fromUserAccount.status !== "ACTIVE" || toUserAccount.status !== "ACTIVE") {
        return res.status(400).json({ message: "fromAccount or toAccount is not active" });
    }

    // start db session
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        // sender balance from ledger
        const balance = await fromUserAccount.getBalance(session);
        if (balance < amount) {
            await session.abortTransaction();
            await emailService.sendTransactionFailureEmail(req.user.email, req.user.name, amount, toAccount);
            return res.status(400).json({
                message: "Insufficient balance. Current balance: " + balance + ", Requested amount: " + amount
            });
        }

        // create transaction
        const [transaction] = await transactionModel.create(
            [
                {
                    fromAccount,
                    toAccount,
                    amount,
                    idempotencyKey,
                    status: "PENDING"
                }
            ],
            { session }
        );

        // debit ledger
        await ledgerModel.create(
            [
                {
                    account: fromAccount,
                    amount: amount,
                    transaction: transaction._id,
                    type: "DEBIT"
                }
            ],
            { session }
        );

        // credit ledger
        await ledgerModel.create(
            [
                {
                    account: toAccount,
                    amount: amount,
                    transaction: transaction._id,
                    type: "CREDIT"
                }
            ],
            { session }
        );

        // mark completed
        transaction.status = "COMPLETED";
        await transaction.save({ session });

        // commit to db
        await session.commitTransaction();

        // send email notification
        await emailService.sendTransactionEmail(
            req.user.email,
            req.user.name,
            amount,
            toAccount
        );

        return res.status(201).json({
            message: "Transaction completed successfully",
            transaction
        });
    } catch (error) {
        if (session.inTransaction()) {
            await session.abortTransaction();
        }
        await emailService.sendTransactionFailureEmail(req.user.email, req.user.name, amount, toAccount);
        return res.status(500).json({
            message: "Transaction failed",
            error: error.message
        });
    } finally {
        session.endSession();
    }
}

async function createInitialFundsTransaction(req, res) {
    const { toAccount, amount, idempotencyKey } = req.body;

    // req validation
    if (!toAccount || amount == null || !idempotencyKey) {
        return res.status(400).json({ message: "toAccount, amount and idempotencyKey are required" });
    }

    if (typeof amount !== "number" || amount <= 0) {
        return res.status(400).json({ message: "amount must be a positive number" });
    }

    if (!mongoose.Types.ObjectId.isValid(toAccount)) {
        return res.status(400).json({ message: "Invalid toAccount id" });
    }

    // validate idempotency key
    const existingTransaction = await transactionModel.findOne({ idempotencyKey });
    if (existingTransaction) {
        return res.status(200).json({
            message: "Transaction already processed",
            transaction: existingTransaction
        });
    }

    // check receiver and system accounts
    const toUserAccount = await accountModel.findById(toAccount);
    if (!toUserAccount) {
        return res.status(404).json({ message: "toAccount not found" });
    }

    const fromUserAccount = await accountModel.findOne({
        user: req.user._id
    });

    if (!fromUserAccount) {
        return res.status(404).json({ message: "System user account not found" });
    }

    if (fromUserAccount._id.equals(toUserAccount._id)) {
        return res.status(400).json({ message: "fromAccount and toAccount cannot be the same" });
    }

    // start db session
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        // create transaction
        const [transaction] = await transactionModel.create(
            [
                {
                    fromAccount: fromUserAccount._id,
                    toAccount: toUserAccount._id,
                    amount,
                    idempotencyKey
                }
            ],
            { session }
        );

        // debit ledger
        await ledgerModel.create(
            [
                {
                    account: fromUserAccount._id,
                    transaction: transaction._id,
                    amount,
                    type: "DEBIT"
                }
            ],
            { session }
        );

        // credit ledger
        await ledgerModel.create(
            [
                {
                    account: toUserAccount._id,
                    transaction: transaction._id,
                    amount,
                    type: "CREDIT"
                }
            ],
            { session }
        );

        // mark completed & commit to db
        transaction.status = "COMPLETED";
        await transaction.save({ session });

        await session.commitTransaction();

        return res.status(201).json({
            message: "Initial funds transaction created successfully",
            transaction
        });
    } catch (error) {
        if (session.inTransaction()) {
            await session.abortTransaction();
        }
        return res.status(500).json({
            message: "Initial funds transaction failed",
            error: error.message
        });
    } finally {
        session.endSession();
    }
}

module.exports = {
    createTransaction,
    createInitialFundsTransaction
};