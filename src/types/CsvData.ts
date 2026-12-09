export type IndicatorCsv = {
  domainCode: string
  indicatorCode: string
  year: number
  value: number
  unit: string
  localAuthority: string
  type: "real" | "imputed"
}

export type DomainDictionaryCsv = {
  domainName: string
  domainCode: string
  localOrGlobal: "local" | "global"
  socialOrEcological: "social" | "ecological"
  thrivingDefinition: string
  whatCouldLookLike: string
  icon: string
  domainNarrative: string
  order: number
}

export type IndicatorDictionaryCsv = {
  domainName: string
  domainCode: string
  indicatorName: string
  indicatorCode: string
  indicatorNarrative: string
  importance: "primary" | "secondary"
  baseline: number | null
  target: number | null
  indicatorDefinition: string
  indicatorSource: string
  indicatorNote: string
}

export type OutputCsv = {
  YEAR: number
  VALUE: number
  UNIT: string
  TYPE: "real" | "imputed"
  INDICATOR: string
  INDICATOR_CODE: string
  DOMAIN: string
  INDICATOR_NARRATIVE: string
  SOURCE: string
  BASELINE: number | null
  AMBITION: number | null
  LOCAL_OR_GLOBAL: "local" | "global"
  SOCIAL_OR_ECOLOGICAL: "social" | "ecological"
}
