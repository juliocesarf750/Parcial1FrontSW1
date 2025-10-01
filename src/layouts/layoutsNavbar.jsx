// layouts/LayoutsNavbar.jsx
import React from 'react';
import { Navbar } from '../components/navbar';
import { Navigate, Outlet } from 'react-router-dom';

export const LayoutNavbar = () => {
  const id_usuario = localStorage.getItem('id');
  if(!id_usuario){
    return <Navigate to={'/login'}/>
  }

  return (
    <>
      <Navbar/>
      <main >
        <Outlet/>
      </main>
    </>
  );
};
