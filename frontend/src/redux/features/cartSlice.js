import { createSlice } from '@reduxjs/toolkit'

const initialState = {
    items: [],
    finalTotal: 0,
    OrignalTotal: 0,
};

const saveLs = (state) => {
    if (typeof window !== "undefined") {
        localStorage.setItem("cart", JSON.stringify({
            items: state.items,
            finalTotal: state.finalTotal,
            OrignalTotal: state.OrignalTotal,
        }));
    }
};

export const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        addTocart: (state, { payload }) => {
            const addQty = Number(payload.qty) || 1;
            const existing = state.items.find((item) => item.id == payload.id)
            if (existing) {
                existing.qty += addQty;
            } else {
                state.items.push({ ...payload, qty: addQty })
            }
            state.OrignalTotal += Number(payload.originalPrice || payload.salePrice || 0) * addQty
            state.finalTotal += Number(payload.salePrice || 0) * addQty

            saveLs(state);
        },
        setCart: (state, { payload }) => {
            state.items = payload?.items || [];
            state.OrignalTotal = Number(payload?.OrignalTotal) || 0;
            state.finalTotal = Number(payload?.finalTotal) || 0;
            saveLs(state);
        },
        removeFromcart: (state, { payload }) => {
            const item = state.items.find(item => item.id === payload.id);

            if (!item) return;

            state.OrignalTotal -= Number(item.originalPrice || item.salePrice || 0) * item.qty;
            state.finalTotal -= Number(item.salePrice || 0) * item.qty;

            state.items = state.items.filter(item => item.id !== payload.id);

            saveLs(state);
        },
        emptyCart: (state) => {
            state.items = [];
            state.finalTotal = 0;
            state.OrignalTotal = 0;
            if (typeof window !== "undefined") {
                localStorage.removeItem("cart");
            }
        },
        increaseQuantity: (state, { payload }) => {
            const item = state.items.find(item => item.id === payload.id);

            if (!item) return;

            item.qty += 1;

            state.OrignalTotal += Number(item.originalPrice || item.salePrice || 0);
            state.finalTotal += Number(item.salePrice || 0);

            saveLs(state);
        },
        decreaseQuantity: (state, { payload }) => {
            const item = state.items.find(item => item.id === payload.id);

            if (!item) return;

            if (item.qty > 1) {
                item.qty -= 1;

                state.OrignalTotal -= Number(item.originalPrice || item.salePrice || 0);
                state.finalTotal -= Number(item.salePrice || 0);
            } else {
                state.OrignalTotal -= Number(item.originalPrice || item.salePrice || 0);
                state.finalTotal -= Number(item.salePrice || 0);

                state.items = state.items.filter(i => i.id !== payload.id);
            }

            saveLs(state);
        },
        lsToCart: (state) => {
            if (typeof window === "undefined") return;
            const raw = localStorage.getItem("cart");
            if (!raw) return;
            try {
                const cart = JSON.parse(raw);
                if (cart) {
                    state.items = cart.items || [];
                    state.OrignalTotal = Number(cart.OrignalTotal) || 0;
                    state.finalTotal = Number(cart.finalTotal) || 0;
                }
            } catch {
                // ignore malformed storage
            }
        },
    },
})


export const { addTocart, setCart, removeFromcart, emptyCart, increaseQuantity, decreaseQuantity, lsToCart } = cartSlice.actions

export default cartSlice.reducer