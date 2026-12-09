import Papa from "papaparse"
import type {
  DomainData,
  Indicator,
  IndicatorConnection,
} from "../types/DonutData"
import connectionsCsv from "../data/Glasgow_Interconnections.csv?raw"
import dataCsv from "../data/GALLANT_Indicators_All.csv?raw"
import domainDictionaryCsv from "../data/Domain_Dictionary v1.0.csv?raw"
import indicatorDictionaryCsv from "../data/Indicators_Dictionary v4.0.csv?raw"
import type {
  DomainDictionaryCsv,
  IndicatorCsv,
  IndicatorDictionaryCsv,
  OutputCsv,
} from "../types/CsvData"

export const readCSVConnection = (csvRow: string[]) => {
  const sourceDomainParts = (csvRow[0] ?? "").split(" ")
  const targetDomainParts = (csvRow[1] ?? "").split(" ")

  const newConnection: IndicatorConnection = {
    sourceName: sourceDomainParts
      .slice(1)
      .join(" ")
      .replaceAll(" and ", " & ")
      .replaceAll("\r\n", "")
      .toLowerCase(),
    sourceQuarter: `${sourceDomainParts[0][0] === "L" ? "local" : "global"}_${sourceDomainParts[0][1] === "E" ? "ecological" : "social"}`,

    targetName: targetDomainParts
      .slice(1)
      .join(" ")
      .replaceAll(" and ", " & ")
      .replaceAll("\r\n", "")
      .toLowerCase(),
    targetQuarter: `${targetDomainParts[0][0] === "L" ? "local" : "global"}_${targetDomainParts[0][1] === "E" ? "ecological" : "social"}`,
    description: csvRow[3], // Proposed Website Text column
  }

  return newConnection
}

export const readIndicatorData = (csvRow: string[]): IndicatorCsv => {
  return {
    domainCode: csvRow[0],
    indicatorCode: csvRow[1],
    year: parseInt(csvRow[2]),
    value: parseFloat(csvRow[3]),
    unit: csvRow[4],
    localAuthority: csvRow[5],
    type: (csvRow[6] ?? "").toLowerCase() === "real" ? "real" : "imputed",
  }
}

export const readDomainDictionaryItem = (
  csvRow: string[]
): DomainDictionaryCsv => {
  return {
    domainName: csvRow[0],
    domainCode: csvRow[1],
    localOrGlobal:
      (csvRow[2] ?? "").toLowerCase() === "local" ? "local" : "global",
    socialOrEcological:
      (csvRow[3] ?? "").toLowerCase() === "social"
        ? "social"
        : "ecological",
    domainNarrative: csvRow[4],
    thrivingDefinition: csvRow[5],
    whatCouldLookLike: csvRow[6],
    icon: csvRow[7],
    order:
      csvRow[8] && !isNaN(parseInt(csvRow[8])) ? parseInt(csvRow[8]) : 0,
  }
}

export const readIndicatorDictionaryItem = (
  csvRow: string[]
): IndicatorDictionaryCsv => {
  return {
    domainName: csvRow[0],
    domainCode: csvRow[1],
    indicatorName: csvRow[2],
    indicatorCode: csvRow[3],
    importance:
      (csvRow[5] ?? "").toLowerCase() === "primary"
        ? "primary"
        : "secondary",
    baseline: isNaN(parseFloat(csvRow[6])) ? null : parseFloat(csvRow[6]),
    target: isNaN(parseFloat(csvRow[7])) ? null : parseFloat(csvRow[7]),
    indicatorDefinition: csvRow[8],
    indicatorSource: csvRow[9],
    indicatorNote: csvRow[10],
    indicatorNarrative: csvRow[11],
  }
}

export const importCsvData = () => {
  const csvConnections = Papa.parse(connectionsCsv)
  const parsedConnections: IndicatorConnection[] = []

  const csvIndicators = Papa.parse(dataCsv)
  const indicatorCsvData: IndicatorCsv[] = []

  const domainDictionaryCsvData = Papa.parse(domainDictionaryCsv)
  const domainDictionaryData: DomainDictionaryCsv[] = []

  const indicatorDictionaryCsvData = Papa.parse(indicatorDictionaryCsv)
  const indicatorDictionaryData: IndicatorDictionaryCsv[] = []

  // Read Connections CSV Data
  if (csvConnections && csvConnections.data) {
    csvConnections.data.forEach((connection, index) => {
      if (index > 0) {
        parsedConnections.push(readCSVConnection(connection as string[]))
      }
    })
  }

  const connectionsData = parsedConnections.filter(
    (pc) => pc.description !== ""
  )

  // Read Domain Dictionary CSV Data
  if (domainDictionaryCsvData && domainDictionaryCsvData.data) {
    domainDictionaryCsvData.data.forEach((data, index) => {
      if (index > 0) {
        domainDictionaryData.push(
          readDomainDictionaryItem(data as string[])
        )
      }
    })
  }

  // Read Indicator Dictionary CSV Data
  if (indicatorDictionaryCsvData && indicatorDictionaryCsvData.data) {
    indicatorDictionaryCsvData.data.forEach((data, index) => {
      if (index > 0) {
        indicatorDictionaryData.push(
          readIndicatorDictionaryItem(data as string[])
        )
      }
    })
  }

  // Read Indicator CSV Data
  if (csvIndicators && csvIndicators.data) {
    csvIndicators.data.forEach((id, index) => {
      if (index > 0) {
        indicatorCsvData.push(readIndicatorData(id as string[]))
      }
    })
  }

  // NEW - Form the Indicator Data object
  const indicatorCodes = [
    ...new Set(indicatorCsvData.map((icsv) => icsv.indicatorCode)),
  ]
  const indicatorData: Indicator[] = []

  // Create a new Indicator for each unique Indicator Code
  indicatorCodes.forEach((ic) => {
    const indicator: Indicator = {
      indicatorCode: ic,
      domainCode: indicatorCsvData.find((i) => i.indicatorCode === ic)!
        .domainCode,
      data: (
        indicatorCsvData.filter((i) => i.indicatorCode === ic) ?? []
      ).map((icsv: IndicatorCsv) => {
        return {
          year: icsv.year,
          value: icsv.value,
          type: icsv.type,
          unit: icsv.unit,
          localAuthority: icsv.localAuthority,
        }
      }),

      // Populated with Dictionary Data later
      domainName: "",
      indicatorName: "",
      indicatorNarrative: "",
      definition: "",
      source: "",
      note: "",
      primary: false,
      baseline: null,
      target: null,
    }

    indicatorData.push(indicator)
  })

  // Apply the dictionary data to each indicator
  indicatorData.forEach((indicator) => {
    const dictionary = indicatorDictionaryData.find(
      (dd) => dd.indicatorCode === indicator.indicatorCode
    )
    if (dictionary) {
      indicator.domainName = dictionary.domainName
      indicator.indicatorName = dictionary.indicatorName
      indicator.indicatorNarrative = dictionary.indicatorNarrative
      indicator.baseline = dictionary.baseline ?? null
      indicator.target = dictionary.target ?? null
      indicator.definition = dictionary.indicatorDefinition
      indicator.source = dictionary.indicatorSource
      indicator.note = dictionary.indicatorNote
      indicator.primary =
        dictionary.importance === "primary" ? true : false
    }
  })

  // Append the CSV Indicator Data into the Domain Data
  const unsortedDomains: DomainData[] = domainDictionaryData.map(
    (domain) => {
      const indicators = indicatorData.filter(
        (id) =>
          id.domainCode.toLowerCase() === domain.domainCode.toLowerCase()
      )
      return {
        name: domain.domainName,
        code: domain.domainCode,
        narrative: domain.domainNarrative,
        quarter: `${domain.localOrGlobal.toLowerCase()}_${domain.socialOrEcological.toLowerCase()}`,
        description: domain.thrivingDefinition,
        target: domain.whatCouldLookLike,
        symbolId: domain.icon,
        indicators,
        order: domain.order,
      } as DomainData
    }
  )

  // Sort the Domains in each lens by their desired order
  const ls = unsortedDomains.filter((d) => d.quarter === "local_social")
  const le = unsortedDomains.filter(
    (d) => d.quarter === "local_ecological"
  )
  const gs = unsortedDomains.filter((d) => d.quarter === "global_social")
  const ge = unsortedDomains.filter(
    (d) => d.quarter === "global_ecological"
  )

  const donutData = [
    ...ls.sort((a, b) => b.order - a.order),
    ...le.sort((a, b) => b.order - a.order),
    ...gs.sort((a, b) => a.order - b.order),
    ...ge.sort((a, b) => a.order - b.order),
  ]

  return { connectionsData, donutData }
}

export const createOutputCsvURL = (donutData: DomainData[]) => {
  const outputCsv: OutputCsv[] = []

  donutData
    .filter((dd) => dd.indicators.length > 0)
    .forEach((domain) => {
      domain.indicators.forEach((ind) => {
        const flattenedItems: OutputCsv[] = ind.data.map((yr) => {
          return {
            LOCAL_OR_GLOBAL: domain.quarter.includes("local")
              ? "local"
              : "global",
            SOCIAL_OR_ECOLOGICAL: domain.quarter.includes("social")
              ? "social"
              : "ecological",
            DOMAIN: domain.name,
            INDICATOR_CODE: ind.indicatorCode,
            INDICATOR: ind.indicatorName,
            YEAR: yr.year,
            VALUE: yr.value,
            UNIT: yr.unit,
            TYPE: yr.type,
            BASELINE: ind.baseline,
            AMBITION: ind.target,
            INDICATOR_NARRATIVE: ind.indicatorNarrative,
            SOURCE: ind.source,
          }
        })

        outputCsv.push(...flattenedItems)
      })
    })

  const csv = Papa.unparse(
    outputCsv.sort((a, b) => {
      const socialEcologicalComparison =
        a.SOCIAL_OR_ECOLOGICAL.localeCompare(b.SOCIAL_OR_ECOLOGICAL)
      if (socialEcologicalComparison !== 0) {
        return socialEcologicalComparison
      }

      return a.DOMAIN.localeCompare(b.DOMAIN)
    }),
    { header: true }
  )
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  return url
}
