import './App.css';
import { BrowserRouter, Route, Routes } from 'react-router';
import Login from './Components/Login';
import Register from './Components/Register';
import Cart from './Components/Cart';
import Checkout from './Components/Checkout';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import CustomerDashboard from './Components/CustomerDashboard';
import MyOrders from './Components/Myorders';
import SeeOrder from './Components/SeeOrder';
import Complain from './Components/Complain';
import SeeComplain from './Components/SeeComplain';
import Home from './Components/Home';
import RetailerHome from './Components/RetailerHome';

function App() {
  return (
     <BrowserRouter>
        <Routes>
           <Route path='/' element={<Login/>}></Route>
           <Route path='/register' element={<Register/>}></Route>
             <Route path='/retailerhome' element={<RetailerHome/>}></Route>
           <Route path='/customerdashboard' element={<CustomerDashboard/>}></Route>
            <Route path='/home' element={<Home/>}></Route>
           <Route path='/cart' element={<Cart/>}></Route>
           <Route path='/checkout' element={<Checkout/>}></Route>
           <Route path='/myorders' element={<MyOrders/>}></Route>
           <Route path='/seeorder' element={<SeeOrder/>}></Route>
           <Route path='/complain' element={<Complain/>}></Route>
           <Route path='/seecomplain' element={<SeeComplain/>}></Route>

        </Routes>

          <ToastContainer
            position="top-right"
            autoClose={3000}
            newestOnTop
            closeOnClick
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="colored"/>
            
     </BrowserRouter>
  );
}

export default App;
