import { createSlice } from "@reduxjs/toolkit";
import { loadFromLocalStorage } from "../utils";
const wishListSlice = createSlice({
    name:"wishList",
    initialState : {
        items : loadFromLocalStorage("wishList",[])
    },
    reducers:{
      toggleWishList(state , action){
            const product = action.payload;
            const item = state.items.find((item)=>item.id === product.id);
            if(item){
                state.items = state.items.filter((item)=>item.id !== product.id)
            }else{
                state.items.push(product)
            }
           
          
        },

        clearWishList(state){
            state.items = [];
            

        }
    }
 
    
})
export const {toggleWishList,clearWishList}=wishListSlice.actions;
export default wishListSlice.reducer;
export const selectWishListItems = (state) => state.wishList.items;
export const selectTotalWishListCount = (state) => state.wishList.items.length;
