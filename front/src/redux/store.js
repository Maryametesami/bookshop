import { configureStore } from "@reduxjs/toolkit";
import cartSlice from "./cartSlice"
import wishListSlice from "./wishListSlice"
export const store = configureStore({
    reducer:{
        cart : cartSlice ,
        wishList : wishListSlice
    }
})
store.subscribe(()=>{
    const state = store.getState();
    localStorage.setItem("cart" , JSON.stringify(state.cart.items))
    localStorage.setItem("wishList" , JSON.stringify(state.wishList.items))
})