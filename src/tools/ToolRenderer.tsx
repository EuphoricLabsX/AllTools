import React from 'react';
import { TOOL_MAP } from '../data/tools';
import { ToolShell } from '../components/ToolShell';
import {
  DiscordEmbedBuilder,
  DiscordMarkdownPreview,
  DiscordProfilePreview,
  DiscordServerPlanner,
  DiscordTimestampGenerator,
  DiscordWebhookBuilder,
} from './DiscordTools';
import {
  Base64Decoder,
  Base64Encoder,
  ColorConverter,
  ColorPicker,
  CssFormatter,
  HtmlFormatter,
  HtmlLivePreview,
  JavascriptFormatter,
  JsonFormatter,
  JsonValidator,
  RegexTester,
  UrlDecoder,
  UrlEncoder,
} from './DeveloperTools';
import {
  CaseConverter,
  CharacterCounter,
  FancyTextGenerator,
  LoremIpsumGenerator,
  RemoveDuplicateLines,
  TextCleaner,
  TextReverser,
  WordCounter,
} from './TextTools';
import {
  CountdownTimer,
  DailyPlanner,
  HabitTracker,
  NotesManager,
  PomodoroTimer,
  TaskOrganizer,
  TodoList,
} from './ProductivityTools';
import {
  ExamCountdown,
  GpaCalculator,
  PercentageCalculator,
  ScientificCalculator,
  StudyTimetableGenerator,
  UnitConverter,
} from './StudentTools';
import {
  BioGenerator,
  HashtagGenerator,
  ImageCompressor,
  QrCodeGenerator,
  UsernameGenerator,
  YoutubeThumbnailPreview,
} from './CreatorTools';
import {
  AgeCalculator,
  CurrencyConverter,
  DateDifferenceCalculator,
  DigitalClock,
  DiscountCalculator,
  PasswordGenerator,
  RandomPicker,
  Stopwatch,
  TimezoneConverter,
  TipSplitCalculator,
} from './EverydayUtilitiesTools';

const TOOL_COMPONENTS: Record<string, React.FC> = {
  // Discord (6)
  'discord-timestamp-generator': DiscordTimestampGenerator,
  'discord-embed-builder': DiscordEmbedBuilder,
  'discord-webhook-builder': DiscordWebhookBuilder,
  'discord-markdown-preview': DiscordMarkdownPreview,
  'discord-server-planner': DiscordServerPlanner,
  'discord-profile-preview': DiscordProfilePreview,
  // Developer (13)
  'json-formatter': JsonFormatter,
  'json-validator': JsonValidator,
  'base64-encoder': Base64Encoder,
  'base64-decoder': Base64Decoder,
  'url-encoder': UrlEncoder,
  'url-decoder': UrlDecoder,
  'html-formatter': HtmlFormatter,
  'css-formatter': CssFormatter,
  'javascript-formatter': JavascriptFormatter,
  'regex-tester': RegexTester,
  'color-picker': ColorPicker,
  'color-converter': ColorConverter,
  'html-live-preview': HtmlLivePreview,
  // Text & Writing (8)
  'word-counter': WordCounter,
  'character-counter': CharacterCounter,
  'case-converter': CaseConverter,
  'text-cleaner': TextCleaner,
  'remove-duplicate-lines': RemoveDuplicateLines,
  'fancy-text-generator': FancyTextGenerator,
  'lorem-ipsum-generator': LoremIpsumGenerator,
  'text-reverser': TextReverser,
  // Productivity (7)
  'pomodoro-timer': PomodoroTimer,
  'todo-list': TodoList,
  'notes-manager': NotesManager,
  'countdown-timer': CountdownTimer,
  'daily-planner': DailyPlanner,
  'task-organizer': TaskOrganizer,
  'habit-tracker': HabitTracker,
  // Student (6)
  'scientific-calculator': ScientificCalculator,
  'percentage-calculator': PercentageCalculator,
  'gpa-calculator': GpaCalculator,
  'unit-converter': UnitConverter,
  'study-timetable-generator': StudyTimetableGenerator,
  'exam-countdown': ExamCountdown,
  // Creator (6)
  'username-generator': UsernameGenerator,
  'bio-generator': BioGenerator,
  'hashtag-generator': HashtagGenerator,
  'qr-code-generator': QrCodeGenerator,
  'image-compressor': ImageCompressor,
  'youtube-thumbnail-preview': YoutubeThumbnailPreview,
  // Everyday Utilities (10)
  'password-generator': PasswordGenerator,
  'timezone-converter': TimezoneConverter,
  'currency-converter': CurrencyConverter,
  'age-calculator': AgeCalculator,
  'stopwatch': Stopwatch,
  'digital-clock': DigitalClock,
  'date-difference-calculator': DateDifferenceCalculator,
  'tip-split-calculator': TipSplitCalculator,
  'random-picker': RandomPicker,
  'discount-calculator': DiscountCalculator,
};

export const ToolRenderer: React.FC<{ toolId: string }> = ({ toolId }) => {
  const tool = TOOL_MAP[toolId];
  const Component = TOOL_COMPONENTS[toolId];

  if (!tool || !Component) {
    return null;
  }

  return (
    <ToolShell tool={tool}>
      <Component />
    </ToolShell>
  );
};
