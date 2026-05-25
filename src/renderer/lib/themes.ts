import defaultTheme from '../themes/default.json'
import catppuccinTheme from '../themes/catppuccin.json'
import draculaTheme from '../themes/dracula.json'
import githubTheme from '../themes/github.json'
import gruvboxTheme from '../themes/gruvbox.json'
import nightOwlTheme from '../themes/night-owl.json'
import nordTheme from '../themes/nord.json'
import oneDarkProTheme from '../themes/one-dark-pro.json'
import pierreTheme from '../themes/pierre.json'
import rosePineTheme from '../themes/rose-pine.json'
import solarizedTheme from '../themes/solarized.json'
import tokyoNightTheme from '../themes/tokyo-night.json'
import vitesseTheme from '../themes/vitesse.json'
import ghosttyTheme from '../themes/ghostty.json'
import hazeTheme from '../themes/haze.json'

export interface ThemeData {
  name: string
  description: string
  background: string
  foreground: string
  accent: string
  info: string
  success: string
  destructive: string
  supportedModes?: string[]
  dark?: {
    background: string
    foreground: string
    accent: string
    info: string
    success: string
    destructive: string
  }
}

export const defaultThemeData = defaultTheme as ThemeData

export const themes: ThemeData[] = [
  defaultTheme as ThemeData,
  catppuccinTheme as ThemeData,
  draculaTheme as ThemeData,
  githubTheme as ThemeData,
  gruvboxTheme as ThemeData,
  ghosttyTheme as ThemeData,
  hazeTheme as ThemeData,
  nightOwlTheme as ThemeData,
  nordTheme as ThemeData,
  oneDarkProTheme as ThemeData,
  pierreTheme as ThemeData,
  rosePineTheme as ThemeData,
  solarizedTheme as ThemeData,
  tokyoNightTheme as ThemeData,
  vitesseTheme as ThemeData,
]
