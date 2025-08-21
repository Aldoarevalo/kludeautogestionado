import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { PDFME_VERSION } from '@pdfme/common';
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';

const externalIcon = <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-4 ml-1">
  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
</svg>


function classNames(...classes: string[]) {
  return classes.filter(Boolean).join(' ');
}

function HelpModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-10">
      <DialogBackdrop
        transition
        className="fixed inset-0 bg-gray-500/75 transition-opacity data-[closed]:opacity-0 data-[enter]:duration-300 data-[leave]:duration-200 data-[enter]:ease-out data-[leave]:ease-in"
      />
      <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
        <button onClick={onClose}>Close</button>
      </div>
    </Dialog>
  );
}

export default function Navigation() {
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const APP_VERSION = import.meta.env.VITE_APP_VERSION || 'dev';
  const navLinks = [];

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    classNames(
      isActive
        ? 'border-green-500 text-green-600'
        : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700',
      'whitespace-nowrap border-b-2 px-1 py-2 text-sm font-medium'
    );

  return (
    <div className="border-b border-gray-200 my-1 overflow-x-auto">
      <nav aria-label="Tabs" className="-mb-px flex items-center space-x-3 px-4">
        <span className="text-xs text-gray-500 select-none">
          Version: {APP_VERSION}
        </span>

        {localStorage.getItem('token') && (
          <div className="flex items-center space-x-2 ml-auto text-sm">
            <span className="text-gray-600">{localStorage.getItem('username')}</span>
            <span className="text-gray-400">| {localStorage.getItem('razon_social')}</span>
            <button
              onClick={() => {
                localStorage.removeItem('token');
                localStorage.removeItem('username');
                window.location.href = '/login';
              }}
              className="text-red-600 hover:text-red-800 border border-red-300 rounded px-2 py-0.5"
            >
              Cerrar sesión
            </button>
          </div>
        )}

        {navLinks.map((item) => (
          <NavLink id={item.id} key={item.to} to={item.to} end className={linkClass}>
            {item.label}
          </NavLink>
        ))}

        <HelpModal isOpen={helpModalOpen} onClose={() => setHelpModalOpen(false)} />
      </nav>
    </div>
  );
}
