# Glasgow's Digital Doughnut

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25232049.svg)](https://doi.org/10.5281/zenodo.25232049)

This repo contains the source code used to build **Glasgow's Thriving Doughnut**, a roughly 10-year long portrait of the city within the framework of Doughnut Economics.

Glasgow's standing is described across over 40 **Domains**. These are categories that describe an aspect of life on Earth. Each domain pertains to one of four different _lenses_:

- Local Social
- Local Ecological
- Global Social
- Global Ecological

Within a particular domain, we may have defined various **Indicators**, which are metrics or measurements that have been compiled to quantify Glasgow's standing in that particular domain. These indicators are based on numeric data from various surveys and studies.

**Note: Not all domains have indicators defined for them, but every indicator has a domain**

# Technologies

### React + TypeScript + Vite

This project is now written in Typescript using the React library, after an initial version was created in javascript. Vite is used here as a build tool and as a local development server.

The project is also configured with ESLint, a code analysis tool for identifying problematic patterns and issues in the code.

Yarn is the package manager, used to install packages and for running local development scripts.

### Additional Packages

- **d3** is used to draw Arcs and Rectangles
- **React-Flow** is used to visualise interconnections
- **visx** is used for drawing Threshold Charts for various Indicators
- **papaparse** is used for parsing input csv files

# Getting Started

### Local Development

To run the site locally, you must first have `yarn` installed. Once this is installed, from the main directory (the one containing `package.json`), run the following commands in a terminal:

- `yarn install`
- `yarn dev`

Voila! This should start the local development server, and make the site accessible at localhost:5173.

To run ESLint, which flags any issues with the code:

- `yarn lint`

Unit tests can be run with:

- `yarn test`

### Project Structure

This site currently does not have an accompanying back-end, **_but this is being considered for future development._** Watch this space 🚀

As there is no database, data files are embedded _directly_ and built with the source code. The main data files are in `> src > data`. This site is built from 4 different input files:

- **Domain_Dictionary v1.0.csv** - Base definitions for the Domains that are displayed on the Doughnut itself. Defines the name of each Domain, its lens (local/global/social/ecological) and the icon used to display it. Contains the text used to display the `Thriving Definition` and `What could this look like?` sections, along with optional Domain Narrative for the `Further Information` section

- **Indicators_Dictionary v3.0.csv** - A dictionary file for various indicators defined within each Domain. Indicators are linked to their Domains via the Domain Code (`DMNCD`). Contains specific information for each indicator, including `Baseline` and `Ambition` values, narrative text for each Indicator (and for the Domain) and `Primary` status (whether it's shown on the Dougnut itself)

- **GALLANT_Indicators_All.csv** - File containing the actual yearly data for the various Indicators. Linked to the dictionary file via the Domain Code (DMNCD) and Indicator Code (INDCD) headers

- **Glasgow_Interconnections.csv** - _A relatively standalone piece._ Links connectivity descriptions to the various Domains via Domain Name and Lens (i.e **LE** -> **Local / Ecological**). Qualitative descriptions on how domains influence one another.

To update which domains are shown on the Doughnut, the **Domain_Dictionary** should be updated. To update the population of Indicators that exist within each Domain, both the **Indicators_Dictionary** and **GALLANT_Indicators_All** files should be updated.

# Deployments

The production site is hosted on **Vercel** - Changes in the `master` branch will result in a direct deployment to the Production environment on Vercel. Pushes to other branches result in a new Preview build being created.

There is (currently) no back-end to this application. The only deployed resource is a front-end site.

# Want to fry your own Doughnut? 🍩

This repo is publicly accessible and may be used as a template for other cities. To build your own city's portrait, you will need to modify the files inside the `> src > data` directory.

All Domains must be specified in `Domain_Dictionary v1.0.csv`, **_for the Doughnut to render you must specify at least one Domain within each of the 4 lenses._**

You may specify as many or as little Indicators as you choose within the Indicators Dictionary and Data files, but any you specify must adhere to the file structure currently implemented.

Any Domains that don't have corresponding Indicator data will display a `Not Known` tooltip when hovered.

# Citations

The Glasgow Doughnut is a result of hard work from many colleagues within the GALLANT project. This code is publicly accessible, but if you go on to use the code presented here in your own work or research, please include a citation to this repository using this Digital Object Identifier (DOI):

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25232049.svg)](https://doi.org/10.5281/zenodo.25232049)
