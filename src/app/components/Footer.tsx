import React from 'react';
import Link from 'next/link';
import { FaLinkedinIn, FaInstagram, FaGoogle } from 'react-icons/fa';

const Footer = () => {
    return (
        <footer className='flex flex-col items-center justify-center bg-[#6E849A]  backdrop-blur-[3px]     text-white py-8 px-4'>
            <div className='w-full max-w-7xl flex flex-col sm:flex-row justify-between items-center sm:items-start gap-6'>
                <div className='text-center sm:text-left'>
                    <h2 className='text-2xl font-bold'>Adrian BAUDUIN</h2>
                    <p className='text-lg'>Trophées en bois sur mesure</p>
                </div>
                
                {/* Social Media Links */}
                <div className='flex flex-col items-center'>
                    <h3 className='text-lg font-semibold'>Suivez-moi</h3>
                    <div className='flex mt-2 space-x-4  justify-center'>
                        <a href='https://www.instagram.com/adrianbauduin/' className='text-xl hover:text-gray-400 transition' target='_blank' rel='noopener noreferrer'><FaInstagram /></a>
                        <a href='https://www.linkedin.com/in/adrian-bauduin-1b152b220/' className='text-xl hover:text-gray-400 transition' target='_blank' rel='noopener noreferrer'><FaLinkedinIn /></a>
                        <a href='https://www.google.com/maps?cid=16751629486346660350' className='text-xl hover:text-gray-400 transition' target='_blank' rel='noopener noreferrer' aria-label='Fiche Google et avis'><FaGoogle /></a>
                    </div>
                </div>
                
                {/* Liens internes */}
                <nav aria-label="Liens utiles" className='flex flex-col items-center sm:items-start'>
                    <h3 className='text-lg font-semibold'>Liens utiles</h3>
                    <Link href='/#realisations' className='mt-2 font-light hover:text-gray-300'>Réalisations</Link>
                    <Link href='/ebeniste-lille' className='font-light hover:text-gray-300'>Ébéniste à Lille</Link>
                    <Link href='/faq' className='font-light hover:text-gray-300'>Questions fréquentes</Link>
                </nav>

                {/* Contact Info */}
                <div className='flex flex-col items-center sm:items-start'>
                    <h3 className='text-lg font-semibold'>Contact</h3>
                    <p className='mt-2 font-light'>Email: bauduin.adrian@gmail.com</p>
                    <p className='font-light'>Téléphone: +33 6 23 28 42 37</p>
                    <address className='font-light not-italic'>30 Rue Henri Regnault, 59000 Lille</address>
                </div>
            </div>
            
            {/* Copyright Section */}
            <div className='w-full text-center mt-6 pt-4 hover:scale-102 '>
               <p className='text-sm'>© {new Date().getFullYear()} Adrian Bauduin. Tous droits réservés.</p>
               <a href="https://kacihamroun.com" className='text-xs font-light hover:text-gray-300'>Site réalisé par Kaci Hamroun</a>
            </div>
        </footer>
    );
};

export default Footer;
