# Unreleased

## What changed

- **Info alerts take the info tone.** The disc of an `info` Alert, the default variant, is now filled from `--info` and `--info-foreground`, as the Badge's `info` variant is, instead of `--primary`. **Apps that update will see it change colour**: in the shipped presets, from the brand colour to a blue. The pair is held to 4.5:1 in light and dark in every preset. An app that keeps its own token values, or a named theme that sets its own primary, sets `--info` and `--info-foreground` to choose the colour.
- **Loading buttons in the blocks.** The Loading, Save bar and Error states blocks use the Button's `loading` instead of a Spinner nested in a disabled button, so each button keeps its label, width, name and focus while it works. The Save bar no longer changes its label to "Saving".
