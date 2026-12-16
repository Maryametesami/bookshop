
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router'
import { Provider } from "react-redux";
import {store} from "./redux/store"
import "vazirmatn/vazirmatn-font-face.css"

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Provider store={store}>
     <App />
    </Provider>
  </BrowserRouter>,
)
