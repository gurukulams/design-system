# Translation check

## Why

A book must not teach something in one language and leave it out in another. Content moderators expect English and Tamil to have the same titles, but nothing enforced it, so gaps were published unnoticed. A Tamil reader of 10th Maths, for example, has no Exercise 1.4.

The build therefore **fails** on a mismatch, locally and in deployment. A warning would be easy to ignore.

The same titles also let the language menu keep the reader's place when switching language.

## What it means for books

* A book with mismatches can't deploy until they are fixed. Its live site stays as it is.
* A title must be a heading, or a bold line with a number such as `1.5`. Content that is present but formatted differently is reported too.
* It checks titles, not the text under them, so it can't prove a translation is complete.

The rules and how to fix a failure are in the [README](../README.md#translations).

## Test results

Tested on 31 December 2026 with Hugo 0.153.0 (the deployment version). "Before" is the theme release the books were downloading, "after" is that release with this check.

### One book: [10th-maths](https://github.com/tnebooks/10th-maths)

| Build | Before | After |
|---|---|---|
| Full book | passes | fails, 6 errors |
| Without the five other failing chapters | passes | fails, 1 error |

The five chapters (numbers and sequences, algebra, coordinate geometry, geometry, mensuration) were removed from a temporary copy. The remaining content was not edited.

```
ERROR Translations don't match
content.ta/docs/relations-and-functions/_index.md: en has 59 titles, ta has 51
  only in en: Exercise 1.4 | Unit Exercise - 1
  titles without a number after 1.3: en has 1 [Recall of standard infinite sets], ta has 0 []
  titles without a number after 1.8: en has 3 [(i) Constant function | (ii) Identity function | (iii) Real valued function], ta has 0 []
  titles without a number after 1: en has 2 [Points to Remember | ICT CORNER], ta has 0 []
ERROR error building site: logged 1 error(s)
```

(The first line of the message has since been expanded to say "titles are missing, or not formatted as titles".)

Checked against the Tamil file:

| Reported title | In Tamil |
|---|---|
| Exercise 1.4 | Appears to be missing: its graph image and second question weren't found |
| (i), (ii), (iii) functions | Present as plain text, not headings |
| Unit Exercise - 1, Points to Remember, ICT CORNER | Present as bold lines |
| Recall of standard infinite sets | Not checked |

### All books tried

| Book | Errors |
|---|---|
| 10th-maths | 6 |
| 10th-science | 27 |
| 10th-social | 27 |
| 11th-physics | 12 |
| 12th-physics | 14 |

These counts include pages with no translation at all. Each needs review before it is read as missing content.

### Automated tests

The three tests in `tests/check-translations.test.js` (which need Hugo installed) and the three in `tests/language-switch.test.js` pass. Two older tests, `docs-inner-tagging` and `docs-rendered-content`, fail both with and without this change.
