#!/usr/bin/python3

import re
from glob import glob
from os import makedirs
from os.path import abspath, basename, dirname, exists
from sys import argv, exit

project_dir = dirname(dirname(abspath(__file__)))
TEMPLATE_RE = re.compile(r".*/([a-z]+)\.tmpl\.([a-z]+)$")

templates = {
    m[1]: (m[2], file)
    for file in glob(f"{project_dir}/templates/*.tmpl.*")
    if (m := TEMPLATE_RE.match(file))
}


def apply_template(language: str, year: str, day: str, detail: str):
    """Creates a file for day and year with template"""
    (extension, template_path) = templates[language]
    inputs_dir = f"{project_dir}/input/{year}"
    makedirs(inputs_dir, exist_ok=True)
    out_file = f"src/{language}_{year}/day{day}_{detail}.{extension}"
    check_exists(out_file)

    open(f"{inputs_dir}/{day}-1.txt", mode="w").close()
    open(f"{inputs_dir}/{day}-test.txt", mode="w").close()

    with open(template_path) as template:
        template_string = template.read()
        templated_file = template_string.replace("${DAY}", day).replace("${YEAR}", year)

        with open(f"{project_dir}/{out_file}", mode="w") as file:
            file.write(templated_file)


def check_exists(out_file: str):
    """Checks if the target out_file already exists in filestructure"""
    if exists(f"{project_dir}/{out_file}"):
        print(f"File {out_file} already exists")
        overwrite = input("Overwrite file? [y/n]: ")
        if overwrite == "n":
            exit()
        elif overwrite != "y":
            print(f"Invalid response detected: {overwrite}. Terminating")
            exit()
        else:
            print(f"Overwriting file: {out_file}")


def parse_argv():
    [language, year, day, detail] = argv[1:]
    if language not in templates:
        raise ValueError(
            f"Template for {language} not found in: {list(templates.keys())}"
        )

    return language, year, day, detail


if __name__ == "__main__":
    try:
        apply_template(*parse_argv())
    except ValueError as e:
        print(e)
        print(f"\nUsage: $ python {basename(__file__)} language year day detail")
        exit()
