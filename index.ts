import type { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
  Home: undefined;
  Search: { initialQuery?: string; initialCategory?: string } | undefined;
  RecipeDetail: { id: string; title?: string };
};

export type RootNavigation = NavigatorScreenParams<RootStackParamList>;
