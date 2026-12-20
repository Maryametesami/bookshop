import { createSlice } from "@reduxjs/toolkit";
import { loadFromLocalStorage } from "../utils";
const cartSlice = createSlice({
    name:"cart",
    initialState : {
        items : loadFromLocalStorage("cart",[])
    },
    reducers:{
     
        addToCart(state, action) {
            const product = action.payload;
            const item = state.items.find((item) => item.id === product.id);
            if (item) {
                if (item.stock > item.quantity) item.quantity++;
            } else {
                if (product.stock) {
                state.items.push({
                    ...product,
                    quantity: product.quantity || 1,
                });
                }
            }
            },
        decreaseFromCart(state , action){
            const id = action.payload;
            const item = state.items.find((item)=>item.id === id);
            if (!item) return;
            if(item.quantity === 1){
                state.items = state.items.filter((item)=> item.id !== id)
            }else{
                
                item.quantity -- ; 
            }

        },
        increaseToCart(state , action){
            const id = action.payload;
            const item = state.items.find((item)=>item.id === id);
            if (!item) return;
            if(item.stock > item.quantity) item.quantity ++;
            
            
        },
        removeFromCart(state , action){
            const id = action.payload;
            state.items = state.items.filter((item)=> item.id !== id)

        },
        clearCart(state){
            state.items=[]

        }
    }
 
    
})
export const {addToCart,decreaseFromCart,increaseToCart,removeFromCart,clearCart}=cartSlice.actions;
export default cartSlice.reducer;
export const selectCartItems = (state) => state.cart.items;
export const selectTotalCartCount = (state) => state.cart.items.reduce((sum,item)=>sum+item.quantity , 0);
export const selectTotalCartPrice = (state) => state.cart.items.reduce((sum,item)=>sum+(item.quantity*item.finalPrice),0);
