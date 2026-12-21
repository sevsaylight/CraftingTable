package com.craftingtable.store.exception;

public class InsufficientStock extends RuntimeException {

    public InsufficientStock(String message) {
        super(message);
    }

    public InsufficientStock(String productTitle, int requested, int available) {
        super("Insufficient stock for '" + productTitle + "'. Requested: " + requested + ", available: " + available + ".");
    }
}