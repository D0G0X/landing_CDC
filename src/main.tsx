import React from "react"

import ReactDOM from "react-dom/client"

import App from "../next-app/src/landing/App"
import { fetchApprovedReviews, submitReview } from "./lib/reviews"

import "./index.css"
import "../next-app/src/landing/components/uleam-sections.css"
import "../next-app/src/landing/landing.css"

const VirtualTour = React.lazy(() =>
  import("../next-app/src/landing/components/virtual-tour").then((module) => ({
    default: module.VirtualTour,
  })),
)
const isTourPage = window.location.pathname
  .replace(/\/$/, "")
  .endsWith("/experiencia-360")

if (isTourPage)
  document.title = "Experiencia 360° | Centro de Convenciones del Pacífico"

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {isTourPage ? (
      <React.Suspense
        fallback={
          <main className="tour-page grid place-items-center" role="status">
            Preparando tu visita…
          </main>
        }
      >
        <VirtualTour />
      </React.Suspense>
    ) : (
      <App loadReviews={fetchApprovedReviews} sendReview={submitReview} quoteHref="mailto:ccpac@uleam.edu.ec" />
    )}
  </React.StrictMode>,
)
