import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Home from './pages/Home';
import Discover from './pages/Discover';
import Planner from './pages/Planner';
import MyTrips from './pages/MyTrips';
import NotFound from './pages/NotFound';
import './styles.css';
function App(){return <AppProvider><BrowserRouter><Routes><Route path="/login" element={<Login/>}/><Route element={<ProtectedRoute/>}><Route element={<Layout/>}><Route path="/" element={<Home/>}/><Route path="/discover" element={<Discover/>}/><Route path="/planner" element={<Planner/>}/><Route path="/my-trips" element={<MyTrips/>}/></Route></Route><Route path="*" element={<NotFound/>}/></Routes></BrowserRouter></AppProvider>}
ReactDOM.createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>);
