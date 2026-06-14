import { useGameEngine } from './hooks/useGameEngine';
import SpinScreen from './screens/SpinScreen';
import BuildScreen from './screens/BuildScreen';
import ResultsScreen from './screens/ResultsScreen';
import styles from './App.module.css';

export default function App() {
  const engine = useGameEngine();
  const { state, validGroups, disabledPlayers, actions } = engine;

  return (
    <div className={styles.app}>
      {state.screen === 'spin' && (
        <SpinScreen state={state} actions={actions} />
      )}
      {state.screen === 'build' && (
        <BuildScreen
          state={state}
          validGroups={validGroups}
          disabledPlayers={disabledPlayers}
          actions={actions}
        />
      )}
      {state.screen === 'results' && (
        <ResultsScreen state={state} actions={actions} />
      )}
    </div>
  );
}
