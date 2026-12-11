import "./css/tokens.css";
import "./css/Normalize.css";
import "./css/App.css";
import "./css/Custom.css";
import Header from "./components/Header";
import Footer from "./components/Footer";
import RouteMeta from "./components/RouteMeta/RouteMeta";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Main from "./pages/Main";
import Page404 from "./pages/Page404";
import { lazy, Suspense, useEffect } from "react";
import GosuslugiBanner from "./components/GosuslugiBanner";
import Cookie from "./components/Cookie";
import { initMetrikaIfConsented } from "./utils/metrika";
import { CookiesProvider } from 'react-cookie'

// Страницы грузятся по требованию: каждая — отдельный чанк
const Contact = lazy(() => import("./pages/Contact"));
const InformationDisclosuresItem = lazy(() => import("./pages/InformationDisclosures/InformationDisclosuresItem"));
const Filials = lazy(() => import("./pages/Filials"));
const Filial = lazy(() => import("./pages/Filial"));
const About = lazy(() => import("./pages/About"));
const History = lazy(() => import("./pages/History"));
const Goals = lazy(() => import("./pages/Goals"));
const MainDirections = lazy(() => import("./pages/MainDirections"));
const AntiCorruption = lazy(() => import("./pages/AntiCorruption"));
const AntiCorruptionNew = lazy(() => import("./pages/AntiCorruptionNew/AntiCorruptionNew"));
const Certs = lazy(() => import("./pages/Certs/Certs"));
const Gardeners = lazy(() => import("./pages/Gardeners"));
const ContactForMedia = lazy(() => import("./pages/ContactForMedia"));
const News2 = lazy(() => import("./pages/News2"));
const NewsDetail = lazy(() => import("./pages/NewsDetail"));
const Consumers = lazy(() => import("./pages/Consumers"));
const AdditionalServices = lazy(() => import("./pages/consumers/AdditionalServices/AdditionalServices"));
const ServicePassports = lazy(() => import("./pages/consumers/ServicePassports"));
const TechnologicalConnection = lazy(() => import("./pages/consumers/TechnologicalConnection"));
const ElectricityAccounting = lazy(() => import("./pages/consumers/ElectricityAccounting"));
const PlannedOutages = lazy(() => import("./pages/consumers/PlannedOutages"));
const CustomerService = lazy(() => import("./pages/consumers/CustomerService"));
const RegulatoryLegalActs = lazy(() => import("./pages/consumers/RegulatoryLegalActs"));
const ConsolidationOfElectric = lazy(() => import("./pages/consumers/ConsolidationOfElectric"));
const ChargingStations = lazy(() => import("./pages/consumers/ChargingStations"));
const SaleOfItems = lazy(() => import("./pages/consumers/SaleOfItems"));
const AttentionFraud = lazy(() => import("./pages/consumers/AttentionFraud"));
const CreditRating = lazy(() => import("./pages/CreditRating"));
const ProductionPrograms = lazy(() => import("./pages/consumers/ProductionPrograms"));
const ProductionPrograms2024 = lazy(() => import("./pages/consumers/ProductionPrograms2024"));
const SpecialProjects = lazy(() => import("./pages/SpecialProjects/SpecialProjects"));
const SecretDisconnect = lazy(() => import("./components/Disconnect/SecretDisconnect"));
const EventDetails = lazy(() => import("./pages/SpecialProjects/EventDetails"));
const InformationOnBonds = lazy(() => import("./pages/InformationOnBonds"));
const Vacancies = lazy(() => import("./pages/Vacancy/Vacancies"));
const Investors = lazy(() => import("./pages/Investors/Investors"));
const InvestorDetail = lazy(() => import("./pages/Investors/InvestorDetail"));
const CompanyRatings = lazy(() => import("./pages/InformationDisclosures/CompanyRatings/CompanyRatings"));
const CompanyRatingsExpert = lazy(() => import("./pages/InformationDisclosures/CompanyRatings/CompanyRatingsExpert"));
const Universities = lazy(() => import("./pages/Vacancy/Practice/Universities"));
const VacanciesTwo = lazy(() => import("./pages/Vacancy/VacanciesTwo"));
const ProductionPrograms2025 = lazy(() => import("./pages/consumers/ProductionPrograms2025"));
const Test = lazy(() => import("./pages/Test/Test"));
const TwentyYears = lazy(() => import("./pages/TwentyYears/TwentyYears"));
const TerritoryOfService = lazy(() => import("./pages/consumers/TerritoryOfService/TerritoryOfService"));
const PassportsCommercialServices = lazy(() => import("./pages/consumers/AdditionalServices/PassportsCommercialServices"));
const RobotAssistant = lazy(() => import("./components/RobotAssistant/RobotAssistant"));

/** Заглушка на время загрузки чанка страницы. */
function RouteFallback() {
  return (
    <div className="route-fallback" role="status" aria-live="polite">
      <span className="route-fallback__spinner" />
      <span className="route-fallback__text">Загрузка…</span>
    </div>
  );
}

function App() {
  useEffect(() => {
    // Метрика грузится только с согласия пользователя (см. utils/metrika.js)
    initMetrikaIfConsented();
    const event = new Event("rendered");
    document.dispatchEvent(event);
  }, []);
  return (
    <div className="App">
      <CookiesProvider>

        <Cookie />
        <BrowserRouter>
          <a className="skip-link" href="#content">
            Перейти к содержимому
          </a>
          <RouteMeta />
          <Header />
          <main id="content" tabIndex={-1}>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
            <Route path="/" element={<Main />} />
            <Route path="/contact" element={<Contact />} />
            <Route
              path="/informationDisclosures/:id"
              element={<InformationDisclosuresItem />}
            />
            {/* Новое раскрытие информации */}
            <Route path="/informationDisclosures" element={<Test />} />
            <Route
              path="/informationDisclosures/companyratings"
              element={<CompanyRatings />}
            />

            <Route
              path="/informationDisclosures/companyratings/expert"
              element={<CompanyRatingsExpert />}
            />
            <Route path="/filials" element={<Filials />} />

            <Route path="/investors" element={<Investors />} />
            <Route path="/investors/:id" element={<InvestorDetail />} />

            <Route path="/filials/:id" element={<Filial />} />
            <Route path="/about" element={<About />} />
            <Route path="/mission" element={<History />} />
            <Route path="/goals" element={<Goals />} />
            <Route path="/mainDirection" element={<MainDirections />} />
            {/* страница реквизитов убрана: они открываются модалкой на /contact */}
            <Route path="/requisites" element={<Navigate to="/contact" replace />} />
            <Route path="/mycareer" element={<Vacancies />} />
            <Route path="/antiCorruption" element={<AntiCorruption />} />
            {/* Новая (скрытая) версия страницы, в меню не добавлена */}
            <Route path="/anti-corruption" element={<AntiCorruptionNew />} />
            <Route path="/certs" element={<Certs />} />
            <Route path="/informationOnBonds" element={<InformationOnBonds />} />
            <Route path="/gardeners" element={<Gardeners />} />
            <Route path="/contactForMedia" element={<ContactForMedia />} />
            <Route path="/specialProjects" element={<SpecialProjects />} />
            <Route path="/specialProjects/:id" element={<EventDetails />} />
            <Route path="/news" element={<News2 />} />
            <Route path="/news2" element={<News2 />} />
            <Route path="/news/:id" element={<NewsDetail />} />
            <Route path="/news2/:id" element={<NewsDetail />} />
            <Route path="/consumers" element={<Consumers />} />
            <Route path="/additionalServices" element={<AdditionalServices />} />
            <Route
              path="/passportscommercialservices"
              element={<PassportsCommercialServices />}
            />
            <Route path="/servicePassports" element={<ServicePassports />} />
            <Route path="/territory" element={<TerritoryOfService />} />
            <Route path="/territoryOfService" element={<TerritoryOfService />} />
            <Route
              path="/technologicalConnection"
              element={<TechnologicalConnection />}
            />
            <Route
              path="/electricityAccounting"
              element={<ElectricityAccounting />}
            />
            <Route
              path="/regulatoryLegalActs"
              element={<RegulatoryLegalActs />}
            />
            <Route path="/customerService" element={<CustomerService />} />
            <Route path="/plannedOutages" element={<PlannedOutages />} />
            <Route
              path="/consumer/planovye-raboty/planovye-otklyucheniya"
              element={<PlannedOutages />}
            />
            <Route
              path="/consolidationOfElectric"
              element={<ConsolidationOfElectric />}
            />
            <Route path="/chargingStations" element={<ChargingStations />} />
            <Route path="/saleOfItems" element={<SaleOfItems />} />
            <Route path="/attentionFraud" element={<AttentionFraud />} />
            <Route
              path="/productionPrograms"
              element={<ProductionPrograms />}
            />
            <Route
              path="/productionPrograms2024"
              element={<ProductionPrograms2024 />}
            />
            <Route
              path="/productionPrograms2025"
              element={<ProductionPrograms2025 />}
            />
            <Route path="/creditRating" element={<CreditRating />} />
            <Route path="/secret" element={<SecretDisconnect />} />
            <Route path="/secrethr" element={<VacanciesTwo />} />
            {/* Старое Раскрытие информации */}
            <Route path="/test" element={<Test />} />
            <Route path="/20years" element={<TwentyYears />} />
            <Route path="/universities" element={<Universities />} />
            <Route path="/*" element={<Page404 />} />
            </Routes>
          </Suspense>
          </main>
          <RobotAssistant/>
          <GosuslugiBanner />
          <Footer />
        </BrowserRouter>
      </CookiesProvider>
    </div>
  );
}

export default App;
