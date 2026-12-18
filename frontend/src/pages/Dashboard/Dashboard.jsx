import { useEffect, useState } from 'react'
import * as XLSX from 'xlsx'
import './Dashboard.css'

import Analytics from '../Analytics/Analytics'
import Forecasting from '../Forecasting/Forecasting'
import Reports from '../Reports/Reports'
import Customers from '../Customers/Customers'
import Products from '../Products/Products'
import Transactions from '../Transactions/Transactions'
import AIAdvisor from '../AIAdvisor/AIAdvisor'
import AnomalyDetection from '../AnomalyDetection/AnomalyDetection'
import AutomatedReports from '../AutomatedReports/AutomatedReports'
import UsersRoles from '../UsersRoles/UsersRoles'
import Settings from '../Settings/Settings'
import Help from '../Help/Help'


function Dashboard({ businessFile, onLogout, userName }) {

  // =========================================================
  // STATE
  // =========================================================

  const [data, setData] = useState([])
  const [activePage, setActivePage] = useState('dashboard')


  // =========================================================
  // PRODUCT CALCULATIONS
  // =========================================================

  const productTotals = data.reduce((totals, row) => {

    const product = row.Product || 'Unknown'
    const units = Number(row.Units) || 0

    if (!totals[product]) {
      totals[product] = {
        product,
        category: row.Category || 'Other',
        units: 0,
        revenue: 0
      }
    }

    totals[product].units += units
    totals[product].revenue += Number(row.Revenue) || 0

    return totals

  }, {})


  const topProducts = Object.values(productTotals)
    .sort((a, b) => b.units - a.units)
    .slice(0, 4)


  // =========================================================
  // FINANCIAL CALCULATIONS
  // =========================================================

  const totalRevenue = data.reduce(
    (sum, row) => sum + Number(row.Revenue || 0),
    0
  )

  const totalExpenses = data.reduce(
    (sum, row) => sum + Number(row.Expenses || 0),
    0
  )

  const totalProfit = totalRevenue - totalExpenses

  const netMargin =
    totalRevenue > 0
      ? (totalProfit / totalRevenue) * 100
      : 0


  // =========================================================
  // DATE FORMATTER
  // =========================================================

  const formatExcelDate = (value) => {

    if (!value) return ''

    const date = new Date(
      Math.round((value - 25569) * 86400 * 1000)
    )

    return date.toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric'
    })
  }


  // =========================================================
  // REVENUE CHART DATA
  // =========================================================

  const revenueChartData = data
    .filter(row => row.Revenue && row.Date)
    .map(row => ({
      date: row.Date,
      revenue: Number(row.Revenue),
      label: formatExcelDate(row.Date)
    }))


  // =========================================================
  // FORECAST CALCULATIONS
  // =========================================================

  const forecastData = revenueChartData
    .slice(-7)
    .map(item => item.revenue)


  const averageRevenue =
    forecastData.length > 0
      ? forecastData.reduce(
          (sum, value) => sum + value,
          0
        ) / forecastData.length
      : 0


  const forecastRevenue = averageRevenue * 1.1


  const latestRevenue =
    revenueChartData.length > 0
      ? revenueChartData[
          revenueChartData.length - 1
        ].revenue
      : 0


  const firstRevenue =
    revenueChartData.length > 0
      ? revenueChartData[0].revenue
      : 0


  const revenueTrend =
    firstRevenue > 0
      ? ((latestRevenue - firstRevenue) / firstRevenue) * 100
      : 0


  // =========================================================
  // CATEGORY CALCULATIONS
  // =========================================================

  const categoryTotals = data.reduce(
    (totals, row) => {

      const category = row.Category || 'Others'
      const revenue = Number(row.Revenue || 0)

      totals[category] =
        (totals[category] || 0) + revenue

      return totals

    },
    {}
  )


  const categoryTotalRevenue = Object.values(
    categoryTotals
  ).reduce(
    (sum, value) => sum + value,
    0
  )


  const categoryData = Object.entries(categoryTotals)
    .map(([category, revenue]) => ({
      category,
      revenue,
      percentage:
        categoryTotalRevenue > 0
          ? (revenue / categoryTotalRevenue) * 100
          : 0
    }))
    .sort(
      (a, b) => b.revenue - a.revenue
    )


  const categoryColors = {
    Electronics: '#6758df',
    Fashion: '#3b82f6',
    'Home & Living': '#20b2aa',
    Beauty: '#f5b335',
    Others: '#c5c7d6'
  }


  // =========================================================
  // REVENUE CHART CALCULATIONS
  // =========================================================

  const chartWidth = 700
  const chartHeight = 220
  const chartPadding = 20


  const maxRevenue = Math.max(
    ...revenueChartData.map(
      item => item.revenue
    ),
    1
  )


  const chartPoints = revenueChartData.map(
    (item, index) => {

      const x =
        chartPadding +
        (
          index /
          Math.max(
            revenueChartData.length - 1,
            1
          )
        ) *
        (
          chartWidth -
          chartPadding * 2
        )


      const y =
        chartHeight -
        chartPadding -
        (
          item.revenue /
          maxRevenue
        ) *
        (
          chartHeight -
          chartPadding * 2
        )


      return `${x},${y}`
    }
  )


  const linePoints = chartPoints.join(' ')


  const areaPoints = [
    `${chartPadding},${chartHeight - chartPadding}`,
    ...chartPoints,
    `${chartWidth - chartPadding},${chartHeight - chartPadding}`
  ].join(' ')


  // =========================================================
  // READ BUSINESS EXCEL FILE
  // =========================================================

  useEffect(() => {

    if (!businessFile) return

    const reader = new FileReader()


    reader.onload = (e) => {

      try {

        const fileData = new Uint8Array(
          e.target.result
        )

        const workbook = XLSX.read(
          fileData,
          { type: 'array' }
        )


        const sheet =
          workbook.Sheets[
            workbook.SheetNames[0]
          ]


        const jsonData =
          XLSX.utils.sheet_to_json(sheet)


        setData(jsonData)

      } catch (error) {

        console.error(
          'Error reading business file:',
          error
        )

      }
    }


    reader.readAsArrayBuffer(businessFile)

  }, [businessFile])


  // =========================================================
  // SIDEBAR MENU ITEM
  // =========================================================

  const renderMenuItem = (
    page,
    icon,
    label
  ) => {

    return (
      <button
        className={`menu-item ${
          activePage === page
            ? 'active'
            : ''
        }`}
        onClick={() =>
          setActivePage(page)
        }
      >
        <span>{icon}</span>
        {label}
      </button>
    )
  }


  // =========================================================
  // MAIN DASHBOARD
  // =========================================================

  const renderDashboard = () => {

    return (
      <>

        {/* =================================================
            WELCOME
        ================================================= */}

        <section className="welcome-row">

          <div>

            <div className="welcome-badge">
              ✨ AI Insights Ready
            </div>

            <h1>
              Good morning, {userName} 👋
            </h1>

            <p>
              Here's what's happening with
              your business today.
            </p>

          </div>


          <div className="dashboard-actions">

            <button className="date-btn">
              ▣ May 18 – Jun 18, 2026
            </button>

            <button className="report-btn">
              ↓ Download Report
            </button>

          </div>

        </section>


        {/* =================================================
            STATS
        ================================================= */}

        <section className="stats-grid">

          {/* TOTAL REVENUE */}

          <div className="dashboard-stat">

            <div className="stat-header">

              <span>
                Total Revenue
              </span>

              <div className="stat-icon purple">
                ₹
              </div>

            </div>

            <h2>
              ₹ {(totalRevenue / 100000).toFixed(2)} Lakh
            </h2>

            <div className="stat-change positive">
              ↑ 18.6%
              <span>
                vs last 30 days
              </span>
            </div>

          </div>


          {/* TOTAL PROFIT */}

          <div className="dashboard-stat">

            <div className="stat-header">

              <span>
                Total Profit
              </span>

              <div className="stat-icon green">
                ↗
              </div>

            </div>

            <h2>
              ₹ {(totalProfit / 100000).toFixed(2)} Lakh
            </h2>

            <div className="stat-change positive">
              ↑ 12.4%
              <span>
                vs last 30 days
              </span>
            </div>

          </div>


          {/* TOTAL EXPENSES */}

          <div className="dashboard-stat">

            <div className="stat-header">

              <span>
                Total Expenses
              </span>

              <div className="stat-icon orange">
                ▤
              </div>

            </div>

            <h2>
              ₹ {(totalExpenses / 100000).toFixed(2)} Lakh
            </h2>

            <div className="stat-change negative">
              ↑ 8.3%
              <span>
                vs last 30 days
              </span>
            </div>

          </div>


          {/* NET MARGIN */}

          <div className="dashboard-stat">

            <div className="stat-header">

              <span>
                Net Margin
              </span>

              <div className="stat-icon blue">
                ◔
              </div>

            </div>

            <h2>
              {netMargin.toFixed(1)}%
            </h2>

            <div className="stat-change positive">
              ↑ 5.2%
              <span>
                vs last 30 days
              </span>
            </div>

          </div>

        </section>


        {/* =================================================
            CHARTS
        ================================================= */}

        <section className="dashboard-grid">

          {/* REVENUE OVERVIEW */}

          <div className="dashboard-card revenue-card">

            <div className="card-heading">

              <div>

                <h3>
                  Revenue Overview
                </h3>

                <p>
                  Track your revenue performance
                </p>

              </div>


              <select>

                <option>
                  Daily
                </option>

                <option>
                  Weekly
                </option>

                <option>
                  Monthly
                </option>

              </select>

            </div>


            <div className="revenue-chart">

              <svg
                className="revenue-svg"
                viewBox="0 0 700 220"
                preserveAspectRatio="none"
              >

                <polygon
                  points={areaPoints}
                  fill="rgba(103, 88, 223, 0.10)"
                />


                <polyline
                  points={linePoints}
                  fill="none"
                  stroke="#6758df"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />


                {chartPoints.map(
                  (point, index) => {

                    const [
                      x,
                      y
                    ] = point.split(',')


                    return (
                      <circle
                        key={index}
                        cx={x}
                        cy={y}
                        r="4"
                        fill="#6758df"
                      />
                    )

                  }
                )}

              </svg>


              <div className="chart-lines">

                <span></span>
                <span></span>
                <span></span>
                <span></span>
                <span></span>

              </div>


              <div className="chart-tooltip">

                <strong>
                  Jun 18, 2026
                </strong>

                <span>
                  Revenue: ₹24.8 Lakh
                </span>

              </div>


              <div className="chart-labels">

                {revenueChartData.map(
                  (item, index) => (

                    <span key={index}>
                      {item.label}
                    </span>

                  )
                )}

              </div>

            </div>

          </div>


          {/* SALES BY CATEGORY */}

          <div className="dashboard-card category-card">

            <div className="card-heading">

              <div>

                <h3>
                  Sales by Category
                </h3>

                <p>
                  Current sales distribution
                </p>

              </div>

            </div>


            <div className="category-content">

              <div className="big-donut">

                <div>

                  <strong>
                    ₹24.8 L
                  </strong>

                  <span>
                    Total Sales
                  </span>

                </div>

              </div>


              <div className="category-list">

                {categoryData.map(
                  (item, index) => (

                    <div
                      key={index}
                      className="category-item"
                    >

                      <span
                        className="category-dot"
                        style={{
                          background:
                            categoryColors[
                              item.category
                            ] || '#999'
                        }}
                      ></span>


                      <span className="category-name">
                        {item.category}
                      </span>


                      <strong>
                        {item.percentage.toFixed(1)}%
                      </strong>

                    </div>

                  )
                )}

              </div>

            </div>

          </div>

        </section>


        {/* =================================================
            BOTTOM CARDS
        ================================================= */}

        <section className="bottom-grid">

          {/* SALES FORECASTING */}

          <div className="dashboard-card forecast-card">

            <div className="card-heading">

              <div>

                <h3>
                  Sales Forecasting
                </h3>

                <p>
                  AI prediction for the next 30 days
                </p>

              </div>


              <span className="ai-tag">
                AI Prediction
              </span>

            </div>


            <div className="forecast-data-label">
              Recent Average:
              ₹{(averageRevenue / 100000).toFixed(2)} L
            </div>


            <div className="forecast-chart">

              <div className="forecast-line historical"></div>


              <div
                className="forecast-line prediction"
                style={{
                  transform: `scaleY(${
                    averageRevenue > 0
                      ? forecastRevenue /
                        averageRevenue
                      : 1
                  })`,
                  transformOrigin: 'bottom'
                }}
              ></div>


              <div className="confidence-area"></div>


              <div className="forecast-value">
                Forecast:
                ₹{(forecastRevenue / 100000).toFixed(2)} L
              </div>

            </div>


            <div className="forecast-labels">

              {revenueChartData
                .slice(-5)
                .map(
                  (item, index) => (

                    <span key={index}>
                      {item.label}
                    </span>

                  )
                )}

            </div>


            <div className="forecast-legend">

              <span>
                ━ Historical
              </span>

              <span>
                ┄ Forecast
              </span>

              <span>
                ▰ Confidence Range
              </span>

            </div>

          </div>


          {/* TOP PRODUCTS */}

          <div className="dashboard-card products-card">

            <div className="card-heading">

              <div>

                <h3>
                  Top Selling Products
                </h3>

                <p>
                  Best performing products
                </p>

              </div>


              <button>
                View All →
              </button>

            </div>


            <div className="product-list">

              {topProducts.map(
                (item, index) => (

                  <div
                    className="product-row"
                    key={item.product}
                  >

                    <span className="rank">
                      {String(
                        index + 1
                      ).padStart(2, '0')}
                    </span>


                    <div className="product-image">

                      {
                        index === 0
                          ? '🎧'
                          : index === 1
                          ? '⌚'
                          : index === 2
                          ? '👕'
                          : '👟'
                      }

                    </div>


                    <div className="product-info">

                      <strong>
                        {item.product}
                      </strong>

                      <small>
                        {item.category}
                      </small>

                    </div>


                    <b>
                      ₹{(
                        item.revenue /
                        100000
                      ).toFixed(2)} L
                    </b>

                  </div>

                )
              )}

            </div>

          </div>


          {/* AI ADVISOR */}

          <div className="dashboard-card advisor-card">

            <div className="advisor-header">

              <div className="advisor-icon">
                ✦
              </div>


              <div>

                <h3>
                  AI Business Advisor
                </h3>

                <span>
                  ● Online
                </span>

              </div>

            </div>


            <div className="advisor-message">

              <strong>
                Hi {userName} 👋
              </strong>


              <p>

                I've analyzed your recent
                business data. Your revenue
                is trending{' '}

                <b>
                  {revenueTrend >= 0
                    ? 'upward'
                    : 'downward'}
                </b>{' '}

                by{' '}

                <b>
                  {Math.abs(
                    revenueTrend
                  ).toFixed(1)}%
                </b>.

              </p>

            </div>


            <p className="advisor-question">
              What would you like to know?
            </p>


            <button>
              Why did my sales change?
            </button>


            <button>
              What will sell next month?
            </button>


            <button>
              How can I improve profit?
            </button>


            <div className="advisor-input">

              <span>
                Ask AI anything...
              </span>

              <b>
                ➤
              </b>

            </div>

          </div>

        </section>


        {/* =================================================
            ALERTS & ANOMALIES
        ================================================= */}

        <section className="alerts-card dashboard-card">

          <div className="card-heading">

            <div>

              <h3>
                Alerts & Anomalies
              </h3>

              <p>
                Important business events
                detected by AI
              </p>

            </div>


            <button>
              View All →
            </button>

          </div>


          <div className="alert-list">

            {/* DANGER */}

            <div className="alert-item danger">

              <div className="alert-icon">
                !
              </div>


              <div>

                <strong>
                  Sales dropped by 23%
                </strong>

                <p>
                  West India region ·
                  2 hours ago
                </p>

              </div>


              <span>
                High
              </span>

            </div>


            {/* WARNING */}

            <div className="alert-item warning">

              <div className="alert-icon">
                ₹
              </div>


              <div>

                <strong>
                  High expense detected
                </strong>

                <p>
                  Marketing category ·
                  5 hours ago
                </p>

              </div>


              <span>
                Medium
              </span>

            </div>


            {/* INFO */}

            <div className="alert-item info">

              <div className="alert-icon">
                ⌁
              </div>


              <div>

                <strong>
                  Unusual transaction detected
                </strong>

                <p>
                  ₹78,999 · 1 day ago
                </p>

              </div>


              <span>
                Review
              </span>

            </div>

          </div>

        </section>

      </>
    )
  }


  // =========================================================
  // ACTIVE PAGE RENDERER
  // =========================================================

  const renderActivePage = () => {

    switch (activePage) {

      case 'analytics':
        return <Analytics data={data} />


      case 'forecasting':
        return <Forecasting />


      case 'reports':
        return <Reports />


      case 'customers':
        return <Customers />


      case 'products':
        return <Products />


      case 'transactions':
        return <Transactions />


      case 'ai-advisor':
        return <AIAdvisor />


      case 'anomaly-detection':
        return <AnomalyDetection />


      case 'automated-reports':
        return <AutomatedReports />


      case 'users-roles':
        return <UsersRoles />


      case 'settings':
        return <Settings />


      case 'help':
        return <Help />


      case 'dashboard':
      default:
        return renderDashboard()

    }
  }


  // =========================================================
  // MAIN COMPONENT
  // =========================================================

  return (

    <div className="dashboard-page">

      {/* =====================================================
          SIDEBAR
      ===================================================== */}

      <aside className="dashboard-sidebar">

        {/* BRAND */}

        <div className="dashboard-brand">

          <div className="dashboard-logo">
            ✦
          </div>


          <div>

            <h2>
              Stratify
            </h2>

            <span>
              Business Intelligence
            </span>

          </div>

        </div>


        {/* MAIN MENU */}

        <div className="menu-section">

          <small>
            MAIN
          </small>


          {renderMenuItem(
            'dashboard',
            '⌂',
            'Dashboard'
          )}


          {renderMenuItem(
            'analytics',
            '▥',
            'Analytics'
          )}


          {renderMenuItem(
            'forecasting',
            '⌁',
            'Forecasting'
          )}


          {renderMenuItem(
            'reports',
            '▤',
            'Reports'
          )}


          {renderMenuItem(
            'customers',
            '♙',
            'Customers'
          )}


          {renderMenuItem(
            'products',
            '◇',
            'Products'
          )}


          {renderMenuItem(
            'transactions',
            '▣',
            'Transactions'
          )}

        </div>


        {/* AI AUTOMATION */}

        <div className="menu-section">

          <small>
            AI AUTOMATION
          </small>


          {renderMenuItem(
            'ai-advisor',
            '✦',
            'AI Advisor'
          )}


          {renderMenuItem(
            'anomaly-detection',
            '⚠',
            'Anomaly Detection'
          )}


          {renderMenuItem(
            'automated-reports',
            '▣',
            'Automated Reports'
          )}

        </div>


        {/* SETTINGS */}

        <div className="menu-section">

          <small>
            SETTINGS
          </small>


          {renderMenuItem(
            'users-roles',
            '♙',
            'Users & Roles'
          )}


          {renderMenuItem(
            'settings',
            '⚙',
            'Settings'
          )}

        </div>


        {/* HELP */}

        <div className="sidebar-bottom">

          {renderMenuItem(
            'help',
            '?',
            'Help & Support'
          )}

        </div>


        {/* LOGOUT */}

        <button
          className="logout-btn"
          onClick={onLogout}
        >
          ↪ Logout
        </button>

      </aside>


      {/* =====================================================
          MAIN AREA
      ===================================================== */}

      <main className="dashboard-main">

        {/* TOPBAR */}

        <header className="dashboard-topbar">

          {/* MOBILE BRAND */}

          <div className="mobile-brand">

            <div className="dashboard-logo">
              ✦
            </div>

            <strong>
              BizIntel AI
            </strong>

          </div>


          {/* SEARCH */}

          <div className="dashboard-search">

            <span>
              ⌕
            </span>


            <input
              type="text"
              placeholder="Search anything..."
            />

          </div>


          {/* TOPBAR ACTIONS */}

          <div className="topbar-actions">

            <button className="icon-btn">
              ☼
            </button>


            <button
              className="icon-btn notification"
              onClick={() =>
                alert(
                  'You have 3 new notifications.'
                )
              }
            >

              🔔

              <span>
                3
              </span>

            </button>


            <button
              className="profile"
              onClick={() =>
                setActivePage('users-roles')
              }
            >

              <div className="avatar">
                T
              </div>


              <div>

                <strong>
                  {userName}
                </strong>

                <small>
                  Administrator
                </small>

              </div>


              <span>
                ⌄
              </span>

            </button>

          </div>

        </header>


        {/* =================================================
            CONTENT
        ================================================= */}

        <div className="dashboard-content">

          {renderActivePage()}

        </div>

      </main>

    </div>
  )
}


export default Dashboard