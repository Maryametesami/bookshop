import {getBooks,getFilters} from "../services/api"
import BookCard from "../components/BookCard"
import useGetData from "../hooks/useGetData";
import { useSearchParams } from "react-router";
import { useState } from "react";
import { formatNumber } from "../utils";


export default function Books(){
    
     const [searchParams,setSearchParams]=useSearchParams()
   function updateFilter(key,value){
    const next = new URLSearchParams(searchParams)
    if(value){
        next.set(key,value)
    }else{
        next.delete(key)
    }
    setSearchParams(next , {replace:true})
   } 
   function clearFilter(){
    setSearchParams({})
   }
   const minPrice=searchParams.get("minPrice")??"";
   const maxPrice=searchParams.get("maxPrice")??"";
   const q=searchParams.get("q")??"";
   const category=searchParams.get("category")??"";
   const inStock=searchParams.get("inStock")??"";
   const sort=searchParams.get("sort")??"newest";
   const author=searchParams.get("author")??"";
   const publisher=searchParams.get("publisher")??"";
   const hasDiscount=searchParams.get("hasDiscount")??"";
   const yearFrom=searchParams.get("yearFrom")??"";
   const yearTo=searchParams.get("yearTo")??"";
   const page=searchParams.get("page")??"1";
   const limit=searchParams.get("limit")??"12";
   const isTranslated=searchParams.get("isTranslated")??"";
   const minRating=searchParams.get("minRating")??"";



    const queryParams = {
    q: q || undefined,
    category: category || undefined,
    author: author || undefined,
    publisher: publisher || undefined,
    minPrice: minPrice || undefined,
    maxPrice: maxPrice || undefined,
    minRating: minRating || undefined,
    inStock: inStock || undefined,
    hasDiscount: hasDiscount || undefined,
    isTranslated: isTranslated || undefined,
    yearFrom: yearFrom || undefined,
    yearTo: yearTo || undefined,
    sort,
    page,
    limit,
  };
    const {data , loading , error}=useGetData(()=>getBooks(queryParams) , [JSON.stringify(queryParams)])
    const {data:filters , loading:filtersLoading , error:filtersError} = useGetData(getFilters , [])
    const [searchInput, setSearchInput] = useState(q);
   const handleSearchSubmit = (e) => {
          e.preventDefault();
            updateFilter("q", searchInput.trim());
   }
    const toggleCategory = (slug) => {
   const current = category ? category.split(",") : [];
   const next = current.includes(slug)
    ? current.filter((s) => s !== slug)
    : [...current, slug];
  updateFilter("category", next.join(","));
};

const meta = data?.meta; 
const goToPage = (p) => updateFilter("page", p === 1 ? "" : p);



    return (
        <div className="container">
            <div className="list-page">
                <aside className="filters panel">
                    <div className="filters-top">
                        <span className="filters-title">فیلترها</span>
                         <button type="button" className="btn-text-danger" onClick={clearFilter}>
                            حذف همه
                        </button>
                    </div>
                    {filtersError ? <span> {filtersError}</span> : filtersLoading ? <span>در حال آماده سازی فیلترها</span> : (
                        <>
                        <div className="filter-group">
                            <label className="filter-label">جستجو</label>
                            <form onSubmit={handleSearchSubmit} className="search-form">
                                   <input type="text" className="input" placeholder="عنوان، نویسنده یا ناشر..." value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
                                    <button type="submit" className="btn-primary btn-block">
                                    جستجو
                                    </button>
                                    
                            </form>
                            
                         

                        </div>
                        <div className="filter-group filter-group-tight">
                            <span className="filter-label">دسته‌بندی</span>
                            <div className="filter-list">
                            {filters?.data.categories.map((cat)=>(
                                <label key={cat.slug} className="check-row">
                                     <input type="checkbox"  onChange={() => toggleCategory(cat.slug)} checked={category.split(",").includes(cat.slug)} />
                                    <span className="check-grow">{cat.name}</span>
                                    <span className="check-count">
                                           {formatNumber(cat.bookCount)}
                                     </span>
                                </label>
                                 ))}

                            </div>

                        </div>
                          <div className="filter-group filter-group-tight">
                            <span className="filter-label">نویسنده</span>
                            <div className="filter-list">
                           
                                <label>
                                     <select className="input select"  onChange={(e) => updateFilter("author", e.target.value)} value={author}>
                                        <option value="">همه</option>
                                        {filters?.data.authors.map((a)=>(
                                            <option key={a.name} value={a.name}>{a.name}</option>
                                            ))}
                                    </select>
                                  
                                  
                                </label>
                               

                            </div>

                        </div>
                        <div className="filter-group filter-group-tight">
                            <span className="filter-label">ناشر</span>
                            <div className="filter-list">
                           
                                <label>
                                     <select className="input select"  onChange={(e) => updateFilter("publisher", e.target.value)} value={publisher}>
                                        <option value="">همه</option>
                                        {filters?.data.publishers.map((p)=>(
                                            <option key={p.name} value={p.name}>{p.name}</option>
                                            ))}
                                    </select>
                                  
                                  
                                </label>
                               

                            </div>

                        </div>
                        <div className="filter-group filter-group-tight">
                            <span className="filter-label">حداقل امتیاز</span>
                       
                                     <select className="input select"  onChange={(e) => updateFilter("minRating", e.target.value)} value={minRating}>
                                        <option value="">همه</option>
                                        <option value="2">بالای 2 امتیاز</option>
                                        <option value="3">بالای 3 امتیاز</option>
                                        <option value="4">بالای 4 امتیاز</option>
                                         
                                    </select>
                        
                        </div>
                        <div className="filter-group filter-group-tight">
                            <span className="filter-label">بازه ی قیمت </span>
                             <div className="filter-pair">
                                <input type="number" className="input input-num" placeholder="از" value={minPrice} onChange={(e) => updateFilter( "minPrice", e.target.value )}/>
                                <input type="number" className="input input-num" placeholder="تا" value={maxPrice} onChange={(e) => updateFilter( "maxPrice", e.target.value )}/>
                                           
                            </div>
                        
                        </div>
                        <div className="filter-group filter-group-tight">
                            <span className="filter-label">بازه ی سال انتشار</span>
                             <div className="filter-pair">
                                <input type="number" className="input input-num" placeholder="از" value={yearFrom} onChange={(e) => updateFilter( "yearFrom", e.target.value )}/>
                                <input type="number" className="input input-num" placeholder="تا" value={yearTo} onChange={(e) => updateFilter( "yearTo", e.target.value )}/>
                                           
                            </div>
                        
                        </div>
                        <div className="filter-group filter-group-tight">
                            <span className="filter-label">ویژگی ها</span>
                             <div className="filter-pair">
                                <label className="check-row">
                                    <input type="checkbox" checked={inStock==="true"} onChange={(e) => updateFilter( "inStock", e.target.checked ? "true" : "" )}/>
                                    <span>فقط موجودها</span>
                                </label>
                                <label className="check-row">
                                    <input type="checkbox"checked={hasDiscount==="true"} onChange={(e) => updateFilter( "hasDiscount", e.target.checked ? "true" : "" )}/>
                                    <span>فقط تخفیف دارها</span> 
                                </label>
                                
                            </div>
                        
                        </div>
                         <div className="filter-group filter-group-tight">
                            <span className="filter-label">نوع کتاب </span>
                             <label className="check-row">
                                <input type="radio" name="isTranslated" checked={isTranslated===""} onChange={()=>updateFilter("isTranslated","")}/>
                                 <span>همه</span>
                            </label>
                             <label className="check-row">
                                <input type="radio" name="isTranslated" checked={isTranslated==="true"} onChange={()=>updateFilter("isTranslated","true")}/>
                                <span>ترجمه شده ها</span>
                             </label>
                                <label className="check-row">
                                    <input type="radio" name="isTranslated" checked={isTranslated==="false"} onChange={()=>updateFilter("isTranslated","false")}/>
                                <span>تالیفی ها</span>
                                </label>
                                
                          
                        </div>
                        </>
                        
                        
                        )}

                </aside>
                <main className="results">
                    <div className="toolbar">
                                <div>
                                  <h1 className="page-title">لیست کتاب‌ها</h1>

                                </div>
                                <div className="sort">
                                  <span>مرتب‌سازی:</span>
                                  <select
                                    className="input select"
                                    value={sort}
                                    onChange={(e) => updateFilter("sort", e.target.value )}
                                  >
                                    {filters?.data.sortOptions.map((opt) => (
                                      <option key={opt.value} value={opt.value}>
                                        {opt.label}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                              <div className="book-grid">
                                  {error ? <span className="msg-error">{error}</span> : loading ?  <span className="loading-text">در حال آماده‌سازی...</span> : data?.data.length===0 ? <span>کتابی برای نمایش وجود ندارد</span> : data.data.map((book)=><BookCard key={book.id} book={book}/>)}
           

                              </div>
                              {meta && meta.totalPages > 1 && (
                                <div className="pagination">
                                    <button
                                    className="btn-secondary page-btn page-nav"
                                    disabled={Number(page) <= 1}
                                    onClick={() => goToPage(Number(page) - 1)}
                                    >
                                    قبلی
                                    </button>

                                    {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map((p) => (
                                    <button
                                        key={p}
                                       className={`btn-secondary page-btn ${p === Number(page) ? "page-current" : ""}`}
                                        onClick={() => goToPage(p)}
                                    >
                                        {formatNumber(p)}
                                    </button>
                                    ))}

                                    <button
                                    className="btn-secondary page-btn page-nav"
                                    disabled={!meta.hasNextPage}
                                    onClick={() => goToPage(Number(page) + 1)}
                                    >
                                    بعدی
                                    </button>
                                </div>
                                )}
                    
                </main>

            </div>
        </div>
        
       

        
    )
}