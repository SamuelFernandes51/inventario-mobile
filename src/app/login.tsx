import { Screen } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { CustomInput } from "@/components/ui/input";
import { CustomizedBox } from "@/components/ui/CustomizedBox";
import { View, Text, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet } from "react-native";
import { useState } from "react";


export default function Login() {

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')


  return (
    <Screen contentStyle={styles.content}>
      <KeyboardAvoidingView>
        <View>
          <Text>
          </Text>
        </View>

          <CustomizedBox style={{}}>
            <View>
              <CustomInput
                value={email}
                onChangeText={setEmail}
                placeholder="Insira aqui seu email aqui"
              >
              </CustomInput>
            </View>
            <View>
              <CustomInput
                value={password}
                onChangeText={setPassword}
                placeholder="Insira sua senha aqui"
              >
              </CustomInput>
            </View>
            <View>
              <Button label="Entrar">
              </Button>
            </View>
          </CustomizedBox>



      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex:1
  },
  content: {
    justifyContent: "center", 
    alignItems: "center",
  }
});