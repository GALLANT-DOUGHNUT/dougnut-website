import {
  useState,
  useEffect,
  useRef,
  useCallback,
  type CSSProperties,
} from "react"
import { scaleRadial } from "d3-scale"
import { select, type Selection } from "d3-selection"
import "../Admin/Admin.css"
import { Tooltip } from "./Tooltip"
import type {
  DomainData,
  IndicatorConnection,
} from "../../types/DonutData"
import {
  AdjustIndicatorArcs,
  createDonutInnerSectors,
  createDonutOuterSectors,
  createSafeSpaceWireframes,
  fadeInWireframe,
  fadeOutWireframe,
  getArcId,
  hasCompletePrimaryIndicator,
  type WireframeSelection,
} from "../../helpers/DonutHelpers"
import { DomainLabels } from "../Indicator/DomainLabels"
import Box from "@mui/material/Box"
import type { SxProps } from "@mui/material/styles"
import { DomainDetails } from "../Indicator/DomainDetails"
import { DonutStrings } from "../../resources/strings"
import theme from "../../theme"
import { AboutSection } from "./AboutSection"

export type DonutGeometry = {
  outerRadius: number
  innerRadius: number
  ringRadius: number
  smallRingRadius: number
  margin: number
  innerTextRadius: number
  outerTextRadius: number
}

export type UnrolledGeometry = {
  windowWidth: number
  windowHeight: number
  centralBarHeight: number
  barMaxHeight: number
}

type DonutChartProps = {
  data: DomainData[]
  year: number
  setHoverText: React.Dispatch<React.SetStateAction<string>>
  domain: DomainData | null
  setDomain: React.Dispatch<React.SetStateAction<DomainData | null>>
  allConnections: IndicatorConnection[]
  showConnections: boolean
  setShowConnections: React.Dispatch<React.SetStateAction<boolean>>
  showAbout: boolean
  setShowAbout: React.Dispatch<React.SetStateAction<boolean>>
  showWireframe: boolean
}

const canvasStyles: SxProps = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  width: "100%",
  height: "100%",
  position: "relative",
}

const donutSvgStyles: CSSProperties = {
  position: "relative",
  top: "4px",
  width: "100vw",
  height: "100vw",
  transform: "scale(1.07)",
}

const horizontalLineStyles: SxProps = {
  backgroundColor: "black",
  position: "absolute",
  width: "100%",
  height: 5,
  top: "50%",
  transform: "translateY(30%)",
  pointerEvents: "none",
}

export const DonutChart = ({
  setHoverText,
  data,
  year,
  domain,
  setDomain,
  allConnections,
  showConnections,
  setShowConnections,
  showAbout,
  setShowAbout,
  showWireframe,
}: DonutChartProps) => {
  const size = 700
  const outerRadius = size / 2 - 20
  const innerRadius = outerRadius / 2
  const ringRadius = size / 7
  const smallRingRadius = size / 9.2

  const margin = 3
  const innerTextRadius = innerRadius - (ringRadius + smallRingRadius) / 4
  const outerTextRadius = innerRadius + (ringRadius + smallRingRadius) / 4

  const [overlayVisible, setOverlayVisible] = useState(false)

  const [tooltipVisible, setTooltipVisible] = useState(false)
  const [tooltipDomain, setTooltipDomain] = useState<DomainData | null>(
    null
  )
  const [tooltipX, setTooltipX] = useState(0)
  const [tooltipY, setTooltipY] = useState(0)

  const [prevYear, setPrevYear] = useState(year)
  const [initialised, setInitialised] = useState(false)
  const [connections, setConnections] = useState<IndicatorConnection[]>([])

  // 2024 Wireframes only shown when toggle applied, safeSpace ones shown regardless
  const [wireframes, setWireframes] = useState<{
    inner2024: WireframeSelection[]
    outer2024: WireframeSelection[]
    safeSpace: WireframeSelection[]
  }>({ inner2024: [], outer2024: [], safeSpace: [] })

  const ref = useRef<SVGSVGElement | null>(null)

  const donutGeometry: DonutGeometry = {
    outerRadius,
    innerRadius,
    ringRadius,
    smallRingRadius,
    margin,
    innerTextRadius,
    outerTextRadius,
  }

  const yOuter = scaleRadial()
    .range([innerRadius + ringRadius / 2 + margin, outerRadius]) // Domain will be define later.
    .domain([0, 140]) // Domain of Y is from 0 to the max seen in the data

  const yInner = scaleRadial()
    .range([innerRadius - ringRadius / 2 - margin, 10]) //This is 10 because the inner part of the graph would become too pointy
    .domain([0, 100])

  const CreateBarChart = useCallback(
    (svg: Selection<SVGSVGElement | null, unknown, null, undefined>) => {
      const onDomainOpen = (domain: DomainData) => {
        document.body.scrollTop = 0
        document.documentElement.scrollTop = 0

        setOverlayVisible(true)
        setDomain(domain)

        const connectionName = domain.name
          .replace(" and ", " & ")
          .toLowerCase()

        const connections = allConnections.filter(
          (c) =>
            (c.sourceName === connectionName &&
              c.sourceQuarter === domain.quarter) ||
            (c.targetName === connectionName &&
              c.targetQuarter === domain.quarter)
        )
        setConnections(connections)

        document.body.style.overflow = "hidden"
      }

      const onMouseOver = (_event: MouseEvent, domain: DomainData) => {
        if (domain.quarter === "global_ecological") {
          setHoverText(DonutStrings.hoverText.globalEcological)
        } else if (domain.quarter === "global_social") {
          setHoverText(DonutStrings.hoverText.globalSocial)
        } else if (domain.quarter === "local_ecological") {
          setHoverText(DonutStrings.hoverText.localEcological)
        } else if (domain.quarter === "local_social") {
          setHoverText(DonutStrings.hoverText.localSocial)
        }

        setTooltipVisible(true)
        setTooltipDomain(domain)

        // Highlight the corresponding arc
        const arcId = getArcId(domain)
        const arc = document.getElementById(arcId)
        if (arc) {
          arc.setAttribute(
            "fill",
            domain.code && hasCompletePrimaryIndicator(domain)
              ? theme.palette.common.arcHover
              : theme.palette.common.arcEmptyHover
          )
        }
      }

      const onMouseMove = (event: MouseEvent) => {
        setTooltipX(event.clientX + 10)
        setTooltipY(event.clientY + 10)
      }

      const onMouseLeave = (_event: MouseEvent, domain: DomainData) => {
        setTooltipVisible(false)
        setHoverText("")

        // De-highlight the corresponding arc
        const arcId = getArcId(domain)
        const arc = document.getElementById(arcId)
        if (arc) {
          arc.setAttribute(
            "fill",
            domain.code && hasCompletePrimaryIndicator(domain)
              ? theme.palette.common.arc
              : theme.palette.common.arcEmpty
          )
        }
      }

      if (!initialised) {
        // TODO: This is to remove the element from last render, probably not a good way of doing this
        svg.selectAll("g").remove()
        const group = svg
          .append("g")
          .attr(
            "transform",
            "translate(" + size / 2 + "," + size / 2 + ")"
          )

        const innerWireframes = createDonutInnerSectors(
          data,
          year,
          donutGeometry,
          group,
          yInner,
          onDomainOpen,
          onMouseOver,
          onMouseMove,
          onMouseLeave
        )
        const innerSafeWireframes = createSafeSpaceWireframes(
          data,
          "social",
          donutGeometry,
          group,
          yInner
        )

        const outerWireframes = createDonutOuterSectors(
          data,
          year,
          donutGeometry,
          group,
          yOuter,
          onDomainOpen,
          onMouseOver,
          onMouseMove,
          onMouseLeave
        )
        const outerSafeWireframes = createSafeSpaceWireframes(
          data,
          "ecological",
          donutGeometry,
          group,
          yOuter
        )

        setInitialised(true)
        setPrevYear(year)
        setWireframes({
          inner2024: innerWireframes,
          outer2024: outerWireframes,
          safeSpace: [...innerSafeWireframes, ...outerSafeWireframes],
        })
      } else {
        AdjustIndicatorArcs(
          data,
          prevYear,
          year,
          donutGeometry,
          yOuter,
          yInner,
          onMouseOver
        )
        setPrevYear(year)
      }
    },
    // [Linter Bypass] - Complains about prevYear being missing from dependency array but including it visually
    // affects the animation transition for the arc changes

    //eslint-disable-next-line
    [
      data,
      year,
      innerRadius,
      outerRadius,
      margin,
      size,
      ringRadius,
      setHoverText,
      innerTextRadius,
      outerTextRadius,
      smallRingRadius,
      allConnections,
      initialised,
    ]
  )

  // Handle show/hide of the Latest (2024) wireframes
  useEffect(() => {
    if (initialised && wireframes) {
      wireframes.inner2024.forEach((wf) => {
        wf.style("visibility", showWireframe ? "visible" : "hidden")
      })
      wireframes.outer2024.forEach((wf) => {
        wf.style("visibility", showWireframe ? "visible" : "hidden")
      })
    }
  }, [data, showWireframe, wireframes, initialised])

  // Handle show/hide of the safe-space wireframes (not toggle-dependent)
  useEffect(() => {
    if (initialised && wireframes) {
      const visible = wireframes.safeSpace.filter((wf) =>
        wf.attr("id")?.includes(`${year}`)
      )
      const hidden = wireframes.safeSpace.filter(
        (wf) => !wf.attr("id")?.includes(`${year}`)
      )
      visible.forEach((v) => fadeInWireframe(v))
      hidden.forEach((v) => fadeOutWireframe(v))
    }
  }, [year, wireframes, initialised])

  useEffect(() => {
    const svgElement = select(ref.current)
    CreateBarChart(svgElement)
  }, [CreateBarChart])

  return (
    <Box sx={canvasStyles}>
      <svg
        ref={ref}
        height={size}
        width={size}
        style={donutSvgStyles}
        viewBox={`0 0 ${size} ${size}`}
      ></svg>
      <>
        {window.location.pathname !== "/" ? null : (
          <>
            <Box
              id="donut-global-local-boundary-line"
              sx={horizontalLineStyles}
            ></Box>
            <Tooltip
              year={year}
              domain={tooltipDomain}
              x={tooltipX}
              y={tooltipY}
              visible={tooltipVisible}
            />
            {showAbout ? (
              <AboutSection
                data={data}
                showAbout={showAbout}
                setShowAbout={setShowAbout}
                connections={allConnections}
              />
            ) : domain ? (
              <DomainDetails
                donutData={data}
                visible={overlayVisible}
                setVisible={setOverlayVisible}
                domain={domain}
                setDomain={setDomain}
                indicatorConnections={connections}
                allConnections={allConnections}
                unrolled={false}
                showConnections={showConnections}
                setShowConnections={setShowConnections}
              />
            ) : (
              <></>
            )}
            <DomainLabels domain={domain} unrolled={false} />
          </>
        )}
      </>
    </Box>
  )
}
