 export function formatPrice(price){

     return `${price.toLocaleString("fa-IR")} تومان`;

 }
 export function formatNumber(number){

     return number.toLocaleString("fa-IR") ;

 }
 export function loadFromLocalStorage(key , defaultValue){
   try{
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved):defaultValue;

   }catch{
      return defaultValue;
   }
   
 }