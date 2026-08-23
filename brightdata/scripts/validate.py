#!/usr/bin/env python3
"""
Post-run validation for Amazon product scraper output.
Checks data quality, completeness, and schema conformance.

Usage:
    python validate.py data/amazon-products-laptops-20260816.jsonl
    python validate.py data/amazon-products-laptops-20260816.jsonl --phase 1
"""

import json
import sys
import argparse
from pathlib import Path
from dataclasses import dataclass, field
from typing import Optional


@dataclass
class ValidationReport:
    total_rows: int = 0
    valid_rows: int = 0
    errors: list = field(default_factory=list)
    warnings: list = field(default_factory=list)
    field_stats: dict = field(default_factory=dict)
    duplicate_asins: int = 0

    @property
    def pass_rate(self) -> float:
        return self.valid_rows / self.total_rows if self.total_rows else 0

    @property
    def passed(self) -> bool:
        return self.pass_rate >= 0.95 and len(self.errors) == 0


REQUIRED_FIELDS = {"asin", "title", "productUrl"}
PHASE1_FIELDS = {"asin", "title", "price", "productUrl"}
PHASE2_FIELDS = {"asin", "title", "price", "rating", "reviewCount", "imageUrl", "productUrl"}


def validate_asin(asin: str) -> bool:
    return isinstance(asin, str) and len(asin) == 10 and asin.isalnum()


def validate_url(url: str) -> bool:
    return isinstance(url, str) and url.startswith("https://www.amazon.com/dp/")


def validate_price(price) -> bool:
    if price is None:
        return True
    return isinstance(price, (int, float)) and price >= 0


def validate_rating(rating) -> bool:
    if rating is None:
        return True
    return isinstance(rating, (int, float)) and 0 <= rating <= 5


def validate_review_count(count) -> bool:
    if count is None:
        return True
    return isinstance(count, int) and count >= 0


def validate_row(row: dict, phase: int) -> list:
    errors = []
    required = PHASE1_FIELDS if phase == 1 else PHASE2_FIELDS

    for field_name in required:
        if field_name not in row:
            errors.append(f"Missing required field: {field_name}")

    if not validate_asin(row.get("asin", "")):
        errors.append(f"Invalid ASIN: {row.get('asin')}")

    if not validate_url(row.get("productUrl", "")):
        errors.append(f"Invalid product URL: {row.get('productUrl')}")

    if not validate_price(row.get("price")):
        errors.append(f"Invalid price: {row.get('price')}")

    if phase >= 2:
        if not validate_rating(row.get("rating")):
            errors.append(f"Invalid rating: {row.get('rating')}")
        if not validate_review_count(row.get("reviewCount")):
            errors.append(f"Invalid review count: {row.get('reviewCount')}")

    return errors


def run_validation(file_path: str, phase: int = 1) -> ValidationReport:
    report = ValidationReport()
    seen_asins = set()
    fields_to_check = PHASE1_FIELDS if phase == 1 else PHASE2_FIELDS

    for f in fields_to_check:
        report.field_stats[f] = {"present": 0, "null": 0}

    path = Path(file_path)
    if not path.exists():
        report.errors.append(f"File not found: {file_path}")
        return report

    with open(path, "r", encoding="utf-8") as f:
        for line_num, line in enumerate(f, 1):
            line = line.strip()
            if not line:
                continue

            report.total_rows += 1
            try:
                row = json.loads(line)
            except json.JSONDecodeError as e:
                report.errors.append(f"Line {line_num}: Invalid JSON - {e}")
                continue

            row_errors = validate_row(row, phase)
            if not row_errors:
                report.valid_rows += 1
            else:
                report.errors.extend([f"Line {line_num}: {e}" for e in row_errors])

            asin = row.get("asin")
            if asin:
                if asin in seen_asins:
                    report.duplicate_asins += 1
                seen_asins.add(asin)

            for f_name in fields_to_check:
                if f_name in row:
                    if row[f_name] is None:
                        report.field_stats[f_name]["null"] += 1
                    else:
                        report.field_stats[f_name]["present"] += 1

    null_threshold = 0.10
    for f_name, stats in report.field_stats.items():
        if f_name in ("asin", "title", "productUrl"):
            continue
        total = stats["present"] + stats["null"]
        if total > 0:
            null_rate = stats["null"] / total
            if null_rate > null_threshold:
                report.warnings.append(
                    f"High null rate for '{f_name}': {null_rate:.1%} ({stats['null']}/{total})"
                )

    if report.duplicate_asins > 0:
        report.warnings.append(f"Found {report.duplicate_asins} duplicate ASINs")

    return report


def print_report(report: ValidationReport, phase: int):
    print(f"\n{'='*60}")
    print(f"  VALIDATION REPORT — Phase {phase}")
    print(f"{'='*60}")
    print(f"\n  Total rows:       {report.total_rows}")
    print(f"  Valid rows:       {report.valid_rows}")
    print(f"  Pass rate:        {report.pass_rate:.1%}")
    print(f"  Duplicate ASINs:  {report.duplicate_asins}")

    print(f"\n  Field Statistics:")
    for f_name, stats in report.field_stats.items():
        total = stats["present"] + stats["null"]
        if total > 0:
            pct = stats["present"] / total * 100
            print(f"    {f_name:15s}  {stats['present']:5d} present  ({pct:.0f}%)")

    if report.errors:
        print(f"\n  Errors ({len(report.errors)}):")
        for err in report.errors[:10]:
            print(f"    - {err}")
        if len(report.errors) > 10:
            print(f"    ... and {len(report.errors) - 10} more")

    if report.warnings:
        print(f"\n  Warnings ({len(report.warnings)}):")
        for warn in report.warnings:
            print(f"    - {warn}")

    status = "PASSED" if report.passed else "FAILED"
    print(f"\n  Result: {status}")
    print(f"{'='*60}\n")


def main():
    parser = argparse.ArgumentParser(description="Validate Amazon scraper output")
    parser.add_argument("file", help="Path to the JSONL output file")
    parser.add_argument("--phase", type=int, choices=[1, 2], default=1,
                        help="Validation phase (1=core, 2=extended)")
    args = parser.parse_args()

    report = run_validation(args.file, args.phase)
    print_report(report, args.phase)

    sys.exit(0 if report.passed else 1)


if __name__ == "__main__":
    main()
