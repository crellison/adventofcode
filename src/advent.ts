import path from "node:path"
import url from "node:url"
import fs from "node:fs"
import { parseArgs } from "node:util"

const SRC_DIR = path.dirname(url.fileURLToPath(import.meta.url))

const getDay = (dir: string, day: string) => {
  const dayFile = fs.readdirSync(dir).find((value) => value.match(`day${day}_.*.(mj|t)s`) !== null)

  if (dayFile === undefined) {
    throw new RangeError(`File for day ${day} not found in ${dir}`)
  }

  return path.resolve(dir, dayFile)
}

const getInput = (year: string, day: string, inputSuffix: string) => {
  const inputPath = path.resolve(SRC_DIR, `../input/${year}/${day}-${inputSuffix}.txt`)
  if (!fs.existsSync(inputPath)) {
    throw new Error(
      `Requested input for ${day} with suffix <${inputSuffix}> does not exist at ${inputPath}`,
    )
  }
  return fs.readFileSync(inputPath).toString().trim()
}

const main = async () => {
  const { values } = parseArgs({
    options: {
      year: {
        type: "string",
      },
      day: {
        type: "string",
      },
      suffix: {
        type: "string",
      },
    },
  })
  if (!values.day || !values.suffix || !values.year) {
    console.error(`
      Insufficient parameters. See Usage:
      $ bun path/to/effectfulAdvent.ts --year <year> --day <day> --suffix <input-type>)`)
    process.exit(1)
  }
  const dir = path.resolve(SRC_DIR, `./ts_${values.year}/`)
  fs.mkdirSync(dir, { recursive: true })
  const dayFile = getDay(dir, values.day)
  const input = getInput(values.year, values.day, values.suffix)

  const dayModule = await import(dayFile)

  console.log(`part one: ${dayModule.part1(input)}`)
  console.log(`part two: ${dayModule.part2(input)}`)
}

main()
