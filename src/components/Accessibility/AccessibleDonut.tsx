import Box from "@mui/material/Box"
import type { SxProps } from "@mui/material/styles"
import type {
  DomainData,
  IndicatorConnection,
} from "../../types/DonutData"
import { AccessibleDomain } from "./AccessibleDomain"

type AccessibleDonutProps = {
  data: DomainData[]
  year: number
  allConnections: IndicatorConnection[]
}

const navigationStyles: SxProps = {
  position: "fixed",
  top: "1rem",
  left: "1rem",
  zIndex: 10000,
  width: "1px",
  height: "1px",
  p: 0,
  overflow: "hidden",
  clipPath: "inset(50%)",
  whiteSpace: "nowrap",
}

export const AccessibleDonut = ({
  data,
  year,
  allConnections,
}: AccessibleDonutProps) => {
  return (
    <Box
      component="nav"
      sx={navigationStyles}
      aria-label="EXPLORE THE VARIOUS DIGITAL DOUGHNUT DOMAINS"
    >
      <h2>Explore Domains</h2>
      <ul aria-label="Domain List">
        {data.map((domain) => {
          return (
            <AccessibleDomain
              key={`domain-${domain.name}-${domain.quarter}`}
              domain={domain}
              year={year}
              allConnections={allConnections}
            />
          )
        })}
      </ul>
    </Box>
  )
}
