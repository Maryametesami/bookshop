const API_BASE_URL = import.meta.env.VITE_API_URL;

const handleResponse = (response, data) => {
  if (!response.ok) {
    const error = new Error(data.error?.message || "خطای نامشخص رخ داد");
    error.code = data.error?.code || "UNKNOWN_ERROR";
    throw error;
  }
  return data;
};

const handleError = (error) => {
  if (error.code) throw error;


  throw new Error("ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.");
}
const buildQuery = (params = {}) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    search.set(key, String(value));
  });
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}
export const healthCheck = async () => {
    try{
    const response = await fetch(`${API_BASE_URL}/api/health`)
    const data = await response.json();
    return await handleResponse(response , data)
    } catch(error) {
        handleError(error)
    }
}
export const getBooks = async (params = {}) => {
    try{
    const response = await fetch(`${API_BASE_URL}/api/books${buildQuery(params)}`)
    const data = await response.json();
    return handleResponse(response , data)
    }catch(error){
        handleError(error)
    }
}
export const getBookDetail= async (id) => {
    try{
         const response = await fetch(`${API_BASE_URL}/api/books/${id}`)
         const data = await response.json();
    return await handleResponse(response , data)
    }
    catch(error){
        handleError(error)
    }
}
export const getBooksRelate= async (id) => {
     try{
    const response = await fetch(`${API_BASE_URL}/api/books/${id}/related`)
    const data = await response.json();
    return await handleResponse(response , data)
     } catch(error){
        handleError(error)
    }
}
export const getCategories = async () => {
    try{
    const response = await fetch(`${API_BASE_URL}/api/categories`)
    const data = await response.json();
    return await handleResponse(response , data)
    }
     catch(error){
        handleError(error)
    }
}
export const getFilters = async () => {
    try{
    const response = await fetch(`${API_BASE_URL}/api/filters`)
    const data = await response.json();
    return await handleResponse(response , data)
    }
    catch(error){
        handleError(error)
    }
}
export const handleDiscount = async (code, totalPrice) => {
    try{
         const response = await fetch(`${API_BASE_URL}/api/discounts/apply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, totalPrice }),
    })
         const data = await response.json();
    return handleResponse(response , data)
        

    }
        catch(error){
        handleError(error)
    }
   
}