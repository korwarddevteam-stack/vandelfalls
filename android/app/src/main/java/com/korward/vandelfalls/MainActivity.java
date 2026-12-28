package com.korward.vandelfalls;

import android.os.Bundle;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    /**
     * PO-207 (D-341): tasto indietro e gesto dal bordo li decide il gioco (src/resa/indietro.ts). Capacitor senza il plugin «App»
     * non li passa alla pagina, e Android chiudeva l'app da qualunque schermata. Se il gioco non ha niente da chiudere (home) o
     * non risponde, l'app va in secondo piano, come fa Android con la prima schermata di un'app.
     */
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView pagina = getBridge() == null ? null : getBridge().getWebView();
                if (pagina == null) {
                    moveTaskToBack(true);
                    return;
                }
                pagina.evaluateJavascript("!!(window.__indietro && window.__indietro())", (gestito) -> {
                    if (!"true".equals(gestito)) moveTaskToBack(true);
                });
            }
        });
    }
}
