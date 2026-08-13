import { useState } from 'react'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <header>
        <h1>My App</h1>
      </header>

      <section id="CalendarSection">
        <p>Calendar</p>
        <table>
          <tr>
            <th>Día</th>
            <th>Comida</th>
            <th>Cena</th>
          </tr>
          <tr>
            <th>Lunes</th>
            <th>Legumbres</th>
            <th>Huevos</th>
          </tr>
          <tr>
            <th>Martes</th>
            <th>Carne</th>
            <th>Wrap</th>
          </tr>
          <tr>
            <th>Miércoles</th>
            <th>Arroz</th>
            <th>Pescado</th>
          </tr>
          <tr>
            <th>Jueves</th>
            <th>Pasta</th>
            <th>Patata/tortilla</th>
          </tr>
          <tr>
            <th>Viernes</th>
            <th>Legumres/guiso</th>
            <th>Huevos/quesadilla</th>
          </tr>
          <tr>
            <th>Sábado</th>
            <th>Carne</th>
            <th>Fideos</th>
          </tr>
          <tr>
            <th>Domingo</th>
            <th>Arroz/guiso</th>
            <th>Crema</th>
          </tr>
        </table> 
      </section>

      <section id="today">
        Today
      </section>
        
      <section id="spacer"></section>
    </>
  )
}

export default App
