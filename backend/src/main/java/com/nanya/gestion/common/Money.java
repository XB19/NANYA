package com.nanya.gestion.common;

import java.math.BigDecimal;
import java.math.RoundingMode;

public final class Money {

    private Money() {
    }

    public static BigDecimal nz(BigDecimal v) {
        return v == null ? BigDecimal.ZERO : v;
    }

    public static BigDecimal mul(BigDecimal a, BigDecimal b) {
        return nz(a).multiply(nz(b)).setScale(2, RoundingMode.HALF_UP);
    }

    public static BigDecimal div(BigDecimal a, BigDecimal b) {
        if (b == null || b.signum() == 0) {
            return BigDecimal.ZERO;
        }
        return nz(a).divide(b, 2, RoundingMode.HALF_UP);
    }
}
