import React from 'react'
import { Link } from 'react-router-dom'
import homeImage from '../assets/home.png'

export default function Home(){
  return (
    <div>
      <section className="bg-secondary rounded-lg shadow overflow-hidden flex flex-col md:flex-row">
        <div className="flex-1 p-6 flex flex-col justify-center">
          <h1 className="text-5xl font-bold mb-8 text-primary">Produtos Naturais e Orgânicos</h1>
          <p className="mb-4 text-3xl text-primary">Escolhas conscientes para quem valoriza saúde, sabor e sustentabilidade no dia a dia</p>
        </div>
        <div className="w-200 md:w-[40%] h-auto">
          <img 
            src={homeImage} 
            alt="Produtos naturais" 
            className="w-full h-full object-cover"
          />
        </div>
      </section>
      
      <div className="mt-8 flex justify-center">
        <Link 
          to="/produtos" 
          className="px-8 py-4 bg-primary text-white text-lg font-semibold rounded-lg hover:opacity-90 transition-opacity shadow-md"
        >
          Conheça os nossos produtos
        </Link>
      </div>
    </div>
  )
}
