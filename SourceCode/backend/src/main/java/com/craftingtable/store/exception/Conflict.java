package com.craftingtable.store.exception;

public class Conflict extends RuntimeException {

    public Conflict(String message) {
        super(message);
    }
}
