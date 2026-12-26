import { Link } from 'react-router-dom'

export default function About() {
    return (
        <div className="max-w-2xl">
            <h1 className="font-serif text-3xl">About this project</h1>

            <section className="mt-6">
                <h2 className="font-medium">What this is</h2>
                <p className="mt-1 text-stone-700">
                    EnergyShift forecasts the share of each country's energy that comes from renewable
                    sources, for each year from 2023 to 2027. I built it to learn how to take a machine
                    learning project from a notebook to a working website. Renewable energy is one of the
                    clearest long-term shifts in how countries power themselves, and country-level data
                    made it a good subject for a forecasting project.
                </p>
            </section>

            <section className="mt-6">
                <h2 className="font-medium">The data</h2>
                <p className="mt-1 text-stone-700">
                    The data is the{' '}
                    <a
                        href="https://www.kaggle.com/datasets/pralabhpoudel/world-energy-consumption"
                        className="text-emerald-800 underline"
                    >
                        World Energy Consumption dataset on Kaggle
                    </a>
                    , a copy of{' '}
                    <a
                        href="https://github.com/owid/energy-data"
                        className="text-emerald-800 underline"
                    >
                        Our World in Data's energy dataset
                    </a>
                    , which Our World in Data compiles from the Energy Institute's Statistical Review of
                    World Energy, the US Energy Information Administration and Ember. I used the years 1990
                    to 2022. The model forecasts 68 countries. The dataset lists 219 countries, but only 75
                    of them report their renewable share of energy, and 68 of those have 2022 data, which
                    is where every forecast starts.
                </p>
            </section>

            <section className="mt-6">
                <h2 className="font-medium">The model</h2>
                <p className="mt-1 text-stone-700">
                    I compared a simple "no change" baseline, a Ridge regression and a gradient boosting
                    model (HistGradientBoosting), and chose gradient boosting because it had the lowest
                    validation error for every forecast distance from one to five years. It predicts how
                    much a country's share will change and adds that to today's share. Its accuracy is
                    measured against the simple baseline on years it never saw in training; see the{' '}
                    <Link to="/accuracy" className="text-emerald-800 underline">Accuracy page</Link>.
                    The likely range on each forecast is an 80% range built from the model's own past
                    errors at the same forecast distance, using the 10th to 90th percentile of those errors.
                </p>
            </section>

            <section className="mt-6">
                <h2 className="font-medium">Limits to keep in mind</h2>
                <ul className="mt-1 list-disc pl-5 text-stone-700">
                    <li>Forecasts become less certain the further ahead they look.</li>
                    <li>
                        2020 (COVID-19) was an unusual year: energy use fell sharply, and the model did
                        worse than the simple baseline that year.
                    </li>
                    <li>
                        Countries that rely heavily on hydropower are the hardest to predict, because their
                        renewable share swings with rainfall and drought from year to year.
                    </li>
                    <li>These are statistical forecasts, not policy or investment advice.</li>
                </ul>
            </section>

            <section className="mt-6">
                <h2 className="font-medium">Built with</h2>
                <p className="mt-1 text-stone-700">
                    Python, pandas and scikit-learn for the model. React, Tailwind CSS and Recharts
                    for the website.
                </p>
            </section>

            <section className="mt-6">
                <h2 className="font-medium">Links</h2>
                <p className="mt-1 text-stone-700">
                    <a
                        href="https://github.com/Moukthika-y/energyshift"
                        className="text-emerald-800 underline"
                    >
                        Source code on GitHub
                    </a>
                </p>
            </section>
        </div>
    )
}