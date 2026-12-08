const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
    {
        fromAccount: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Account",
            required: [true, "Transaction must be associated with an account"],
            index: true
        },
        toAccount: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Account",
            required: [true, "Transaction must be associated with an account"],
            index: true
        },
        status: {
            type: String,
            enum: {
                values: ["PENDING", "COMPLETED", "FAILED", "REVERSED"],
                message: "Status must be either PENDING, COMPLETED, FAILED or REVERSED"
            },
            default: "PENDING"
        },
        amount: {
            type: Number,
            required: [true, "Amount is required for creating a transaction"],
            min: [0, "Amount must be a positive number"]
        },
        idempotencyKey: {
            type: String,
            required: [true, "Idempotency key is required for transaction"],
            unique: true
        }
    },
    {
        timestamps: true
    }
);

const transactionModel = mongoose.model("Transaction", transactionSchema);
module.exports = transactionModel;